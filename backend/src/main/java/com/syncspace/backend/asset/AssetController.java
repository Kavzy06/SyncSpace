package com.syncspace.backend.asset;

import java.security.Principal;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.syncspace.backend.user.User;
import com.syncspace.backend.user.UserRepository;
import com.syncspace.backend.workspace.WorkspaceService;

// Assets are shared links (documents, designs, folders) kept per workspace.
@RestController
@RequestMapping("/api/assets")
public class AssetController {

    private final AssetRepository assetRepository;
    private final WorkspaceService workspaceService;
    private final UserRepository userRepository;

    public AssetController(
            AssetRepository assetRepository,
            WorkspaceService workspaceService,
            UserRepository userRepository) {
        this.assetRepository = assetRepository;
        this.workspaceService = workspaceService;
        this.userRepository = userRepository;
    }

    @GetMapping
    public List<Asset> getAssets(
            @RequestParam String projectId,
            Principal principal) {

        workspaceService.requireMember(projectId, principal.getName());
        return assetRepository.findByProjectIdOrderByCreatedAtDesc(projectId);
    }

    @PostMapping
    public Asset createAsset(
            @RequestBody CreateAssetRequest request,
            Principal principal) {

        if (request == null || request.projectId() == null || request.projectId().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Workspace is required");
        }

        String name = request.name() == null ? "" : request.name().trim();
        if (name.isEmpty() || name.length() > 120) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Name must be between 1 and 120 characters");
        }

        String url = request.url() == null ? "" : request.url().trim();
        if (url.length() > 2048 || !(url.startsWith("https://") || url.startsWith("http://"))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Link must start with http:// or https://");
        }

        workspaceService.requireMember(request.projectId(), principal.getName());
        User author = currentUser(principal);

        Asset asset = new Asset();
        asset.setProjectId(request.projectId());
        asset.setName(name);
        asset.setUrl(url);
        asset.setAddedBy(author.getName());
        asset.setAddedByEmail(author.getEmail());
        return assetRepository.save(asset);
    }

    @DeleteMapping("/{id}")
    public void deleteAsset(@PathVariable Long id, Principal principal) {
        Asset asset = assetRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Asset not found"));

        workspaceService.requireMember(asset.getProjectId(), principal.getName());

        // Only the person who added the link, or the workspace owner, may remove it.
        boolean isAdder = principal.getName().equalsIgnoreCase(asset.getAddedByEmail());
        boolean isOwner = workspaceService.getMembers(asset.getProjectId(), principal.getName())
            .stream()
            .anyMatch(member -> "OWNER".equals(member.role())
                && principal.getName().equalsIgnoreCase(member.email()));

        if (!isAdder && !isOwner) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                "Only the person who added this link or the workspace owner can remove it");
        }

        assetRepository.delete(asset);
    }

    private User currentUser(Principal principal) {
        return userRepository.findByEmail(principal.getName())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
    }

    public record CreateAssetRequest(String projectId, String name, String url) {}
}
