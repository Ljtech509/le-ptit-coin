import { prisma } from "./db";
// Non-lus (messages + notifications hors « Nouveau message » déjà comptés) : même total pour la pastille de l'icône partout
export async function unreadAdmin() {
  const [messages, notifications] = await Promise.all([
    prisma.message.count({ where: { fromAdmin: false, readByAdmin: false, hiddenForAdmin: false, deletedForAll: false } }),
    prisma.adminNotification.count({ where: { read: false, NOT: { title: "Nouveau message" } } }),
  ]);
  return { messages, notifications };
}
export async function unreadUser(userId) {
  const [messages, notifications] = await Promise.all([
    prisma.message.count({ where: { userId, fromAdmin: true, readByUser: false, hiddenForUser: false, deletedForAll: false } }),
    prisma.notification.count({ where: { userId, read: false, NOT: { title: { startsWith: "Nouveau message" } } } }),
  ]);
  return { messages, notifications };
}
