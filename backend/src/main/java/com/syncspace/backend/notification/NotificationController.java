package com.syncspace.backend.notification;

import java.security.Principal;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {
    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public List<NotificationService.NotificationResponse> getNotifications(Principal principal) {
        return notificationService.getForUser(principal.getName());
    }

    @PutMapping("/{id}/read")
    public void markRead(@PathVariable Long id, Principal principal) {
        notificationService.markRead(id, principal.getName());
    }

    @PutMapping("/read-all")
    public void markAllRead(Principal principal) {
        notificationService.markAllRead(principal.getName());
    }
}
