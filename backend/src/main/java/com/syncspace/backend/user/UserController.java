package com.syncspace.backend.user;

import java.security.Principal;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserRepository userRepository;

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping("/me")
    public ProfileResponse getMe(Principal principal) {
        return ProfileResponse.from(currentUser(principal));
    }

    @PutMapping("/me")
    public ProfileResponse updateMe(
            @RequestBody UpdateProfileRequest request,
            Principal principal) {

        String name = request == null || request.name() == null
                ? ""
                : request.name().trim();

        if (name.isEmpty() || name.length() > 80) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Name must be between 1 and 80 characters"
            );
        }

        User user = currentUser(principal);
        user.setName(name);
        return ProfileResponse.from(userRepository.save(user));
    }

    private User currentUser(Principal principal) {
        return userRepository.findByEmail(principal.getName())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.UNAUTHORIZED, "User not found"
            ));
    }

    public record UpdateProfileRequest(String name) {}

    public record ProfileResponse(Long id, String name, String email) {
        static ProfileResponse from(User user) {
            return new ProfileResponse(user.getId(), user.getName(), user.getEmail());
        }
    }
}
