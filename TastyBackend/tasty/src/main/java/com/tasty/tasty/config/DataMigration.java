package com.tasty.tasty.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Component;
import com.mongodb.client.result.UpdateResult;
import com.tasty.tasty.model.MealSchedule;

import java.util.List;
import java.util.Map;
import java.util.HashMap;

@Component
public class DataMigration implements CommandLineRunner {

    private final MongoTemplate mongoTemplate;

    public DataMigration(MongoTemplate mongoTemplate) {
        this.mongoTemplate = mongoTemplate;
    }

    @Override
    public void run(String... args) {
        migrateRecipeApprovalField();
        cleanupDuplicateSchedules();
    }

    private void migrateRecipeApprovalField() {
        // Fix recipes where 'approved' field is missing entirely
        Query missingField = new Query(
            new Criteria().orOperator(
                Criteria.where("approved").exists(false),
                Criteria.where("approved").is(null)
            )
        );

        long count = mongoTemplate.count(missingField, "recipes");

        if (count > 0) {
            System.out.println("Migration: Found " + count + " recipes without approved field. Fixing...");
            Update update = new Update().set("approved", true);
            UpdateResult result = mongoTemplate.updateMulti(missingField, update, "recipes");
            System.out.println("Migration complete: " + result.getModifiedCount() + " recipes marked as approved.");
        } else {
            System.out.println("No recipe migration needed - all recipes have the approved field.");
        }

        long totalApproved = mongoTemplate.count(
            new Query(Criteria.where("approved").is(true)), "recipes"
        );
        long totalAll = mongoTemplate.count(new Query(), "recipes");
        System.out.println("Recipes: " + totalApproved + " approved / " + totalAll + " total");
    }

    private void cleanupDuplicateSchedules() {
        // Remove duplicate schedule entries per user+day, keeping only the latest
        List<MealSchedule> allSchedules = mongoTemplate.findAll(MealSchedule.class);

        // Group by "userId_day" key, keeping only the latest (last in list)
        Map<String, MealSchedule> latestMap = new HashMap<>();
        List<org.bson.types.ObjectId> toDelete = new java.util.ArrayList<>();

        for (MealSchedule s : allSchedules) {
            String key = s.getUserId().toString() + "_" + s.getDay();
            if (latestMap.containsKey(key)) {
                // Previous entry is a duplicate — mark it for deletion
                toDelete.add(latestMap.get(key).getId());
            }
            latestMap.put(key, s); // always keep the latest one
        }

        if (!toDelete.isEmpty()) {
            System.out.println("Schedule cleanup: Removing " + toDelete.size() + " duplicate schedule entries...");
            for (org.bson.types.ObjectId id : toDelete) {
                Query q = new Query(Criteria.where("_id").is(id));
                mongoTemplate.remove(q, "schedule");
            }
            System.out.println("Schedule cleanup complete.");
        } else {
            System.out.println("No duplicate schedules found.");
        }
    }
}
