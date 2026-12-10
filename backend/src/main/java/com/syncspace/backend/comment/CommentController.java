
package com.syncspace.backend.comment;

import com.syncspace.backend.task.Task;
import com.syncspace.backend.task.TaskRepository;
import com.syncspace.backend.user.User;
import com.syncspace.backend.user.UserRepository;
import com.syncspace.backend.workspace.WorkspaceService;
import com.syncspace.backend.notification.NotificationService;

import java.security.Principal;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/comments")
@CrossOrigin(origins = "http://localhost:5173")
public class CommentController {

    private final CommentRepository commentRepository;
    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final WorkspaceService workspaceService;
    private final SimpMessagingTemplate messagingTemplate;
    private final NotificationService notificationService;

    public CommentController(
            CommentRepository commentRepository,
            TaskRepository taskRepository,
            UserRepository userRepository,
            WorkspaceService workspaceService,
            SimpMessagingTemplate messagingTemplate,
            NotificationService notificationService) {

        this.commentRepository = commentRepository;
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
        this.workspaceService = workspaceService;
        this.messagingTemplate = messagingTemplate;
        this.notificationService = notificationService;
    }

    public record CreateCommentRequest(Long taskId, String text) {}

    @GetMapping
    public List<Comment> getComments(
            @RequestParam String projectId,
            Principal principal) {

        workspaceService.requireMember(
            projectId, principal.getName()
        );

        return commentRepository
            .findByProjectIdOrderByCreatedAtAsc(projectId);
    }

    @PostMapping
    public Comment createComment(
            @RequestBody CreateCommentRequest request,
            Principal principal) {

        if (request == null || request.taskId() == null) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Task ID is required"
            );
        }

        if (request.text() == null || request.text().isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Comment cannot be empty"
            );
        }

        String commentText = request.text().trim();

        if (commentText.length() > 2000) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Comment cannot exceed 2000 characters"
            );
        }

        Task task = taskRepository.findById(request.taskId())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Task not found"
            ));

        workspaceService.requireMember(
            task.getProjectId(), principal.getName()
        );

        User author = userRepository.findByEmail(principal.getName())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.UNAUTHORIZED, "User not found"
            ));

        Comment comment = new Comment();
        comment.setTaskId(task.getId());
        comment.setProjectId(task.getProjectId());
        comment.setText(commentText);
        comment.setAuthor(author.getName());

        Comment savedComment = commentRepository.save(comment);

        if (task.getAssignee() != null
                && !task.getAssignee().equals(String.valueOf(author.getId()))) {
            notificationService.notifyUserId(task.getAssignee(), "TASK_COMMENT",
                author.getName() + " commented on your task: " + task.getTitle(),
                task.getProjectId(), task.getId());
        }

        messagingTemplate.convertAndSend(
            "/topic/workspaces/" + task.getProjectId() + "/comments",
            savedComment
        );

        return savedComment;
    }
}
