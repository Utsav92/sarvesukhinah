-- AlterTable
ALTER TABLE "User" ADD COLUMN     "marketingOptOut" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "Festival" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "kind" TEXT NOT NULL DEFAULT 'FESTIVAL',
    "date" TIMESTAMP(3),
    "confirmed" BOOLEAN NOT NULL DEFAULT false,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "blurb" TEXT NOT NULL DEFAULT '',
    "serviceSlugs" TEXT[],
    "daysBefore" INTEGER NOT NULL DEFAULT 10,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Festival_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MarketingInvite" (
    "id" TEXT NOT NULL,
    "festivalId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "sentAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MarketingInvite_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Festival_slug_key" ON "Festival"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "MarketingInvite_festivalId_userId_key" ON "MarketingInvite"("festivalId", "userId");

-- AddForeignKey
ALTER TABLE "MarketingInvite" ADD CONSTRAINT "MarketingInvite_festivalId_fkey" FOREIGN KEY ("festivalId") REFERENCES "Festival"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MarketingInvite" ADD CONSTRAINT "MarketingInvite_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- Starter calendar: names and suggested ceremonies only. NO dates: an admin enters and confirms each date from a panchang.
INSERT INTO "Festival" ("id","slug","name","kind","blurb","serviceSlugs","daysBefore","confirmed","active") VALUES
 ('fest_diwali','diwali','Diwali','FESTIVAL','The festival of lights: Lakshmi and Ganesh puja at home or for your business.','{}',10,false,true),
 ('fest_navratri','navratri','Navratri','FESTIVAL','Nine nights of the Goddess: Durga puja, path and homam.','{}',10,false,true),
 ('fest_ganesh','ganesh-chaturthi','Ganesh Chaturthi','FESTIVAL','Welcome Lord Ganesha with a traditional sthapana and puja.','{}',10,false,true),
 ('fest_maha_shivratri','maha-shivratri','Maha Shivratri','FESTIVAL','Rudrabhishek and night-long worship of Lord Shiva.','{}',10,false,true),
 ('fest_makar_sankranti','makar-sankranti','Makar Sankranti','FESTIVAL','Auspicious daan, puja and thanksgiving.','{}',10,false,true),
 ('fest_vasant_panchami','vasant-panchami','Vasant Panchami','FESTIVAL','Saraswati puja: a blessed day to begin learning.','{}',10,false,true),
 ('fest_ram_navami','ram-navami','Ram Navami','FESTIVAL','Celebrate the birth of Lord Rama with puja and path.','{}',10,false,true),
 ('fest_hanuman_jayanti','hanuman-jayanti','Hanuman Jayanti','FESTIVAL','Hanuman puja and Sundarkand path.','{}',10,false,true),
 ('fest_janmashtami','janmashtami','Janmashtami','FESTIVAL','Krishna janmotsav puja at home.','{}',10,false,true),
 ('fest_raksha_bandhan','raksha-bandhan','Raksha Bandhan','FESTIVAL','A blessed day for family puja.','{}',10,false,true),
 ('fest_akshaya_tritiya','akshaya-tritiya','Akshaya Tritiya','AUSPICIOUS','A highly auspicious day to begin new ventures, Lakshmi puja and griha pravesh.','{}',10,false,true),
 ('fest_dhanteras','dhanteras','Dhanteras','AUSPICIOUS','Dhan Lakshmi and Kubera puja before Diwali.','{}',7,false,true),
 ('fest_guru_purnima','guru-purnima','Guru Purnima','AUSPICIOUS','Honour your guru; Satyanarayan puja on the full moon.','{}',10,false,true),
 ('fest_onam','onam','Onam','FESTIVAL','Onam pooja and thanksgiving.','{}',10,false,true),
 ('fest_pongal','pongal','Pongal','FESTIVAL','Thai Pongal puja and thanksgiving.','{}',10,false,true)
ON CONFLICT ("slug") DO NOTHING;
