 import * as Notifications from 'expo-notifications';
import { getSetting } from './database';

Notifications.setNotificationHandler({ handleNotification: async () => ({ shouldShowAlert: true, shouldPlaySound: false, shouldSetBadge: false }) });

 export async function initNotifications() {
   try {
     const { status } = await Notifications.requestPermissionsAsync();
     if (status !== 'granted') return;
     await Notifications.cancelAllScheduledNotificationsAsync();
     const name = (await getSetting('partner_name')) || 'أشواق';
     const msgs = [
       `صباح الورد يا ${name} ☀️❤️`,
       `${name}، لا تنسي أنني أحبك أكثر من الأمس 💖`,
       `فكري بي، فأنا أفكر بكِ الآن يا ${name} 💭💘`,
       `أنتِ السبب في كل ابتسامة لي، ${name} 😊✨`,
       `قبل أن تنامي، تذكري أنكِ حلمي، ${name} 💤💕`,
     ];
     for (let i = 0; i < msgs.length; i++) {
       await Notifications.scheduleNotificationAsync({
         content: { title: '💌 رسالة حب', body: msgs[i] },
         trigger: { hour: Math.floor(Math.random() * 12) + 8, minute: Math.floor(Math.random() * 60), repeats: true },
       });
     }
   } catch {}
 }