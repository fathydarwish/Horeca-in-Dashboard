/**
 * Notification Service
 * Handles sending notifications to the Horeca-in notification API
 */

export interface NotificationPayload {
  notification: {
    sender_id: number | string;
    receiver_id: number | string;
    type_id: number | string;
    reference_id: number | string;
    message_en: string;
    message_ar: string;
  };
}

const NOTIFICATION_API_URL = 'https://data.horeca-in.com/realtime/notifications/notification_create.php';

export class NotificationService {
  /**
   * Sends a notification to a user
   */
  static async sendNotification(payload: NotificationPayload): Promise<any> {
    try {
      console.log('🔔 Sending notification:', payload);
      
      const response = await fetch(NOTIFICATION_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('✅ Notification API response:', data);
      return data;
    } catch (error) {
      console.error('❌ Error sending notification:', error);
      throw error;
    }
  }

  /**
   * Helper to send a Job related notification
   */
  static async sendJobNotification(params: {
    adminId: number | string;
    creatorId: number | string;
    jobId: number | string;
    action: 'approved' | 'rejected' | 'blocked' | 'inactive';
    jobTitle: string;
  }) {
    const { adminId, creatorId, jobId, action, jobTitle } = params;
    
    let messageAr = '';
    let messageEn = '';

    switch (action) {
      case 'approved':
        messageAr = `تمت الموافقة على وظيفتك: ${jobTitle}`;
        messageEn = `Your job has been approved: ${jobTitle}`;
        break;
      case 'rejected':
      case 'inactive':
        messageAr = `تم إلغاء تفعيل وظيفتك: ${jobTitle}`;
        messageEn = `Your job has been deactivated: ${jobTitle}`;
        break;
      case 'blocked':
        messageAr = `تم حظر وظيفتك: ${jobTitle}. يرجى التواصل مع الإدارة.`;
        messageEn = `Your job has been blocked: ${jobTitle}. Please contact support.`;
        break;
    }

    return this.sendNotification({
      notification: {
        sender_id: adminId,
        receiver_id: creatorId,
        type_id: 2, // Type 2 is for Jobs as per PHP code
        reference_id: jobId,
        message_en: messageEn,
        message_ar: messageAr,
      },
    });
  }

  /**
   * Helper to send a Course related notification
   */
  static async sendCourseNotification(params: {
    adminId: number | string;
    creatorId: number | string;
    courseId: number | string;
    action: 'approved' | 'rejected' | 'blocked' | 'active' | 'inactive';
    courseTitle: string;
  }) {
    const { adminId, creatorId, courseId, action, courseTitle } = params;
    
    let messageAr = '';
    let messageEn = '';

    switch (action) {
      case 'approved':
      case 'active':
        messageAr = `تمت الموافقة على دورتك: ${courseTitle}`;
        messageEn = `Your course has been approved: ${courseTitle}`;
        break;
      case 'rejected':
      case 'inactive':
        messageAr = `تم إلغاء تفعيل دورتك: ${courseTitle}`;
        messageEn = `Your course has been deactivated: ${courseTitle}`;
        break;
      case 'blocked':
        messageAr = `تم حظر دورتك: ${courseTitle}. يرجى التواصل مع الإدارة.`;
        messageEn = `Your course has been blocked: ${courseTitle}. Please contact support.`;
        break;
    }

    return this.sendNotification({
      notification: {
        sender_id: adminId,
        receiver_id: creatorId,
        type_id: 4, // Type 4 is for Course related as per PHP code hint
        reference_id: courseId,
        message_en: messageEn,
        message_ar: messageAr,
      },
    });
  }
}
