package com.tasty.tasty.controller;

import com.tasty.tasty.model.Recipe;
import com.tasty.tasty.repository.RecipeRepository;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.bson.types.ObjectId;

import java.util.List;

@RestController
@CrossOrigin
@RequestMapping("/admin")
public class AdminController {

    private final RecipeRepository recipeRepository;

    public AdminController(RecipeRepository recipeRepository) {
        this.recipeRepository = recipeRepository;
    }

    // Check if request is from admin
    private boolean isAdmin(HttpServletRequest request) {
        String role = (String) request.getAttribute("role");
        return "ADMIN".equals(role);
    }

    // GET all pending (unapproved) recipes
    @GetMapping("/recipes/pending")
    public ResponseEntity<?> getPendingRecipes(HttpServletRequest request) {
        if (!isAdmin(request)) {
            return ResponseEntity.status(403).body("Access denied: Admin only");
        }
        List<Recipe> pending = recipeRepository.findByApproved(false);
        return ResponseEntity.ok(pending);
    }

    // GET all approved recipes (for admin overview)
    @GetMapping("/recipes/approved")
    public ResponseEntity<?> getApprovedRecipes(HttpServletRequest request) {
        if (!isAdmin(request)) {
            return ResponseEntity.status(403).body("Access denied: Admin only");
        }
        List<Recipe> approved = recipeRepository.findByApproved(true);
        return ResponseEntity.ok(approved);
    }

    // APPROVE a recipe
    @PostMapping("/recipes/{id}/approve")
    public ResponseEntity<?> approveRecipe(@PathVariable("id") String id, HttpServletRequest request) {
        if (!isAdmin(request)) {
            return ResponseEntity.status(403).body("Access denied: Admin only");
        }
        if (!ObjectId.isValid(id)) return ResponseEntity.badRequest().body("Invalid ID");

        ObjectId objId = new ObjectId(id);
        Recipe recipe = recipeRepository.findById(objId).orElse(null);
        if (recipe == null) return ResponseEntity.notFound().build();

        recipe.setApproved(true);
        recipeRepository.save(recipe);
        return ResponseEntity.ok(recipe);
    }

    // REJECT (delete) a pending recipe
    @DeleteMapping("/recipes/{id}/reject")
    public ResponseEntity<?> rejectRecipe(@PathVariable("id") String id, HttpServletRequest request) {
        if (!isAdmin(request)) {
            return ResponseEntity.status(403).body("Access denied: Admin only");
        }
        if (!ObjectId.isValid(id)) return ResponseEntity.badRequest().body("Invalid ID");

        recipeRepository.deleteById(new ObjectId(id));
        return ResponseEntity.ok("Recipe rejected and removed");
    }
}
