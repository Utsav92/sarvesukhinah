import { describe, it, expect, beforeEach, afterEach, afterAll } from "vitest";
import fs from "node:fs/promises";
import { mockClient } from "aws-sdk-client-mock";
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { sdkStreamMixin } from "@smithy/util-stream";
import { Readable } from "node:stream";
import { putObject, getObject, deleteObject, driverName, savePrivate, _resetS3 } from "../src/lib/storage";

const env = process.env as Record<string, string | undefined>;
const saved = { ...env };
const s3mock = mockClient(S3Client);
const PNG = Buffer.concat([Buffer.from([0x89]), Buffer.from("PNG\r\n\x1a\n"), Buffer.alloc(16)]);
const tag = `st-${Date.now()}`;

beforeEach(() => { s3mock.reset(); _resetS3(); });
afterEach(() => { for (const k of ["STORAGE_DRIVER", "S3_BUCKET", "S3_ENDPOINT", "NODE_ENV", "ALLOW_LOCAL_STORAGE"]) { if (saved[k] === undefined) delete env[k]; else env[k] = saved[k]; } });
afterAll(async () => { await fs.rm(`private-uploads/${tag}`, { recursive: true, force: true }); });

describe("local driver", () => {
  it("round-trips and deletes", async () => {
    env.STORAGE_DRIVER = "local";
    await putObject(`${tag}/a.bin`, Buffer.from("hello"), "application/octet-stream");
    expect((await getObject(`${tag}/a.bin`)).toString()).toBe("hello");
    await deleteObject(`${tag}/a.bin`);
    await expect(getObject(`${tag}/a.bin`)).rejects.toThrow();
  });
  it("refuses keys that could escape the storage root", async () => {
    for (const k of ["../etc/passwd", "/abs/path", "a/../../b", "a//b", ""]) {
      await expect(putObject(k, Buffer.from("x"), "x")).rejects.toThrow(/bad key/);
      await expect(getObject(k)).rejects.toThrow(/bad key/);
    }
  });
  it("is refused in production unless explicitly allowed", () => {
    env.NODE_ENV = "production"; env.STORAGE_DRIVER = "local"; delete env.ALLOW_LOCAL_STORAGE;
    expect(() => driverName()).toThrow(/disabled in production/);
    env.ALLOW_LOCAL_STORAGE = "true"; expect(driverName()).toBe("local");
  });
  it("rejects unknown drivers", () => { env.STORAGE_DRIVER = "ftp"; expect(() => driverName()).toThrow(/Unknown STORAGE_DRIVER/); });
});

describe("s3 driver (mocked SDK; not live-tested)", () => {
  beforeEach(() => { env.STORAGE_DRIVER = "s3"; env.S3_BUCKET = "panditseva-test"; });
  it("puts with bucket, key and content type", async () => {
    s3mock.on(PutObjectCommand).resolves({});
    await putObject("media/x.png", PNG, "image/png");
    const call = s3mock.commandCalls(PutObjectCommand)[0].args[0].input;
    expect(call).toMatchObject({ Bucket: "panditseva-test", Key: "media/x.png", ContentType: "image/png" });
    expect(Buffer.isBuffer(call.Body)).toBe(true);
  });
  it("gets bytes back", async () => {
    s3mock.on(GetObjectCommand).resolves({ Body: sdkStreamMixin(Readable.from([PNG])) });
    expect((await getObject("media/x.png")).equals(PNG)).toBe(true);
    expect(s3mock.commandCalls(GetObjectCommand)[0].args[0].input).toMatchObject({ Bucket: "panditseva-test", Key: "media/x.png" });
  });
  it("propagates missing-object errors (so routes can fall back)", async () => {
    s3mock.on(GetObjectCommand).rejects(Object.assign(new Error("NoSuchKey"), { name: "NoSuchKey" }));
    await expect(getObject("nope")).rejects.toThrow(/NoSuchKey/);
  });
  it("deletes by key and requires a bucket", async () => {
    s3mock.on(DeleteObjectCommand).resolves({});
    await deleteObject("media/x.png");
    expect(s3mock.commandCalls(DeleteObjectCommand)[0].args[0].input).toMatchObject({ Key: "media/x.png" });
    delete env.S3_BUCKET; await expect(putObject("k", PNG, "image/png")).rejects.toThrow(/S3_BUCKET/);
  });
  it("document uploads are content-sniffed before they reach the bucket", async () => {
    s3mock.on(PutObjectCommand).resolves({});
    await expect(savePrivate("u1", new File([Buffer.from("<script>")], "id.pdf", { type: "application/pdf" }))).rejects.toThrow(/Only PDF/);
    expect(s3mock.commandCalls(PutObjectCommand)).toHaveLength(0);
    const key = await savePrivate("u1", new File([Buffer.from("%PDF-1.4\n%%EOF")], "id.pdf"));
    expect(key).toMatch(/^u1\/.+\.pdf$/);
    expect(s3mock.commandCalls(PutObjectCommand)[0].args[0].input.ContentType).toBe("application/pdf");
  });
});
