
package com.syncspace.backend.comment;

import com.syncspace.backend.task.Task;
import com.syncspace.backend.task.TaskRepository;

import org.springframework.http.HttpStatus;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/comments")
@CrossOrigin(origins = "http://localhost:5173")
public class CommentController {

    private final CommentRepository commentRepository;
    private final TaskRepository taskRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public CommentController(
            CommentRepository commentRepository,
            TaskRepository taskRepository,
            SimpMessagingTemplate messagingTemplate) {

        this.commentRepository = commentRepository;
        this.taskRepository = taskRepository;
        this.messagingTemplate = messagingTemplate;
    }

    // Request body for creating a comment
    public record CreateCommentRequest(Long taskId, String text) {
    }

    // Get all comments for a workspace
    @GetMapping
    public List<Comment> getComments(@RequestParam String projectId) {

        if (projectId == null || projectId.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Project ID is required");
        }

        return commentRepository
                .findByProjectIdOrderByCreatedAtAsc(projectId);
    }

    // Create a comment
    @PostMapping
    public Comment createComment(
            @RequestBody CreateCommentRequest request) {

        if (request.taskId() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Task ID is required");
        }

        if (request.text() == null || request.text().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Comment cannot be empty");
        }

        String commentText = request.text().trim();

        if (commentText.length() > 2000) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Comment cannot exceed 2000 characters");
        }

        Task task = taskRepository.findById(request.taskId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Task not found"));

        Comment comment = new Comment();

        comment.setTaskId(task.getId());
        comment.setProjectId(task.getProjectId());
        comment.setText(commentText);

        // Temporary until user authentication is implemented
        comment.setAuthor("Kavya");

        Comment savedComment = commentRepository.save(comment);

        // Broadcast the new comment to everyone in this workspace
        messagingTemplate.convertAndSend(
                "/topic/workspaces/" + task.getProjectId() + "/comments",
                savedComment
        );

        return savedComment;
    }
}