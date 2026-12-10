package com.syncspace.backend.notification;

import com.syncspace.backend.user.User;
import com.syncspace.backend.user.UserRepository;
import java.util.List;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

@Service
public class NotificationService {
    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public NotificationService(NotificationRepository notificationRepository,
            UserRepository userRepository, SimpMessagingTemplate messagingTemplate) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
        this.messagingTemplate = messagingTemplate;
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> getForUser(String email) {
        User user = getUser(email);
        return notificationRepository.findAllByRecipient_IdOrderByCreatedAtDesc(user.getId())
                .stream().map(NotificationResponse::from).toList();
    }

    @Transactional
    public void markRead(Long notificationId, String email) {
        User user = getUser(email);
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Notification not found"));
        if (!notification.getRecipient().getId().equals(user.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not your notification");
        }
        notification.setRead(true);
        notificationRepository.save(notification);
    }

    @Transactional
    public void markAllRead(String email) {
        User user = getUser(email);
        notificationRepository.findAllByRecipient_IdOrderByCreatedAtDesc(user.getId())
                .stream().filter(n -> !n.isRead()).forEach(n -> n.setRead(true));
    }

    @Transactional
    public void notifyUserId(String recipientId, String type, String message,
            String projectId, Long taskId) {
        if (recipientId == null || recipientId.isBlank()) return;
        Long id;
        try { id = Long.valueOf(recipientId); }
        catch (NumberFormatException ignored) { return; } // Legacy assignee codes are not account IDs.
        User recipient = userRepository.findById(id).orElse(null);
        if (recipient == null) return;

        Notification notification = new Notification();
        notification.setRecipient(recipient);
        notification.setType(type);
        notification.setMessage(message);
        notification.setProjectId(projectId);
        notification.setTaskId(taskId);
        Notification saved = notificationRepository.save(notification);
        messagingTemplate.convertAndSendToUser(
                recipient.getEmail(), "/queue/notifications", NotificationResponse.from(saved));
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
    }

    public record NotificationResponse(Long id, String type, String message,
            String projectId, Long taskId, boolean read, java.time.LocalDateTime createdAt) {
        static NotificationResponse from(Notification n) {
            return new NotificationResponse(n.getId(), n.getType(), n.getMessage(),
                    n.getProjectId(), n.getTaskId(), n.isRead(), n.getCreatedAt());
        }
    }
}
