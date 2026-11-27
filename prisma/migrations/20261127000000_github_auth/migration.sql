-- AlterTable
ALTER TABLE `User` ADD COLUMN `githubId` INTEGER NULL;

-- CreateIndex
CREATE UNIQUE INDEX `User_githubId_key` ON `User`(`githubId`);

-- Les comptes 42 existants stockaient l'URL d'API : on la remplace par le profil intra
UPDATE `User` SET `url` = CONCAT('https://profile.intra.42.fr/users/', `login`) WHERE `githubId` IS NULL;
