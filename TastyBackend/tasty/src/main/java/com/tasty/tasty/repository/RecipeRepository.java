package com.tasty.tasty.repository;

import com.tasty.tasty.model.Recipe;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

import org.bson.types.ObjectId;

public interface RecipeRepository extends MongoRepository<Recipe, ObjectId> {
    List<Recipe> findByIngredientsNameContainingIgnoreCase(String name);
    List<Recipe> findByTitleContainingIgnoreCase(String title);
    List<Recipe> findByCookingTimeLessThanEqual(int time);
    List<Recipe> findByTypeIgnoreCase(String type);

    // Approved-only queries
    List<Recipe> findByApproved(boolean approved);
    List<Recipe> findByApprovedAndTypeIgnoreCase(boolean approved, String type);
    Page<Recipe> findByApproved(boolean approved, Pageable pageable);
    List<Recipe> findByApprovedAndTitleContainingIgnoreCase(boolean approved, String title);
    List<Recipe> findByApprovedAndCookingTimeLessThanEqual(boolean approved, int time);
    List<Recipe> findByApprovedAndIngredientsNameContainingIgnoreCase(boolean approved, String name);

    // Fallback for previous code expectations
    default List<Recipe> recommendRecipes(String ingredient) {
        return findByApprovedAndIngredientsNameContainingIgnoreCase(true, ingredient);
    }

    default List<Recipe> searchByTitle(String name) {
        return findByApprovedAndTitleContainingIgnoreCase(true, name);
    }
}
