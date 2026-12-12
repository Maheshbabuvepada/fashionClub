
package com.example.service;

import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.example.pro1.Admin;
import com.example.repository.AdminRepository;

@Service
public class AdminService {

    private final AdminRepository repository;
    private final PasswordEncoder passwordEncoder;

    public AdminService(
            AdminRepository repository,
            PasswordEncoder passwordEncoder) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
    }

    public boolean authenticateAdmin(String username, String password) {

        Optional<Admin> admin = repository.findByUsername(username);

        if (admin.isPresent()) {
            return passwordEncoder.matches(
                password,
                admin.get().getPassword()
            );
        }

        return false;
    }

    public boolean createAdmin(
            String creatorUsername,
            String creatorPassword,
            String newUsername,
            String newPassword) {

        // Verify existing admin credentials
        if (!authenticateAdmin(creatorUsername, creatorPassword)) {
            return false;
        }

        if (newUsername == null || newUsername.isBlank()
                || newPassword == null || newPassword.length() < 6) {
            throw new IllegalArgumentException(
                "Username is required and password must have at least 6 characters"
            );
        }

        if (repository.existsByUsername(newUsername)) {
            throw new IllegalArgumentException(
                "This username already exists"
            );
        }

        Admin admin = new Admin();
        admin.setUsername(newUsername);
        admin.setPassword(passwordEncoder.encode(newPassword));
        admin.setRole("ADMIN");

        repository.save(admin);

        return true;
    }
}
