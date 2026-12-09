
package com.syncspace.backend.activity;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/activities")
@CrossOrigin(origins = "http://localhost:5173")
public class ActivityController {

    private final ActivityRepository activityRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public ActivityController(
            ActivityRepository activityRepository,
            SimpMessagingTemplate messagingTemplate) {
        this.activityRepository = activityRepository;
        this.messagingTemplate = messagingTemplate;
    }

    @GetMapping
    public List<Activity> getActivities(@RequestParam String projectId) {
        return activityRepository
                .findByProjectIdOrderByCreatedAtDesc(projectId);
    }

    @PostMapping
    public Activity createActivity(
            @RequestBody CreateActivityRequest request) {

        Activity activity = new Activity();

        activity.setProjectId(request.projectId());
        activity.setTaskId(request.taskId());
        activity.setAction(request.action());
        activity.setDescription(request.description());
        activity.setAuthor(
                request.author() == null ? "Kavya" : request.author()
        );

        Activity savedActivity = activityRepository.save(activity);

        messagingTemplate.convertAndSend(
                "/topic/workspaces/" + savedActivity.getProjectId()
                        + "/activities",
                savedActivity
        );

        return savedActivity;
    }

    public record CreateActivityRequest(
            String projectId,
            Long taskId,
            String action,
            String description,
            String author
    ) {}
}
