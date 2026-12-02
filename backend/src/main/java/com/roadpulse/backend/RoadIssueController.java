package com.roadpulse.backend;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.client.RestTemplate;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;

import java.util.List;

@RestController
@RequestMapping("/api/issues")
@CrossOrigin(origins = "http://localhost:5173")
public class RoadIssueController {

    @Autowired
    private RoadIssueRepository repository;

    @PostMapping
    public RoadIssue reportIssue(@RequestBody RoadIssue newIssue) {
        if (newIssue.getPriority() == null) {
            newIssue.setPriority("Medium");
        }
        newIssue.setStatus("REPORTED");
        return repository.save(newIssue);
    }

    @GetMapping
    public List<RoadIssue> getAllIssues() {
        return repository.findAll();
    }

    @GetMapping("/sorted")
    public List<RoadIssue> getSortedIssues() {
        List<RoadIssue> issues = repository.findAll();
        issues.sort((a, b) -> {
            int pA = a.getPriority() != null && a.getPriority().equals("High") ? 3 : (a.getPriority() != null && a.getPriority().equals("Medium") ? 2 : 1);
            int pB = b.getPriority() != null && b.getPriority().equals("High") ? 3 : (b.getPriority() != null && b.getPriority().equals("Medium") ? 2 : 1);
            return Integer.compare(pB, pA);
        });
        return issues;
    }

    @PatchMapping("/{id}/status")
    public RoadIssue updateStatus(@PathVariable Long id, @RequestParam String status) {
        RoadIssue issue = repository.findById(id).orElseThrow();
        issue.setStatus(status);
        return repository.save(issue);
    }

    @PostMapping("/detect")
    public String detectPothole(@RequestParam("file") MultipartFile file) {
        try {
            String aiUrl = "http://localhost:8000/detect";
            RestTemplate restTemplate = new RestTemplate();
            
            LinkedMultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
            body.add("file", new ByteArrayResource(file.getBytes()) {
                @Override
                public String getFilename() {
                    return file.getOriginalFilename();
                }
            });

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.MULTIPART_FORM_DATA);

            HttpEntity<LinkedMultiValueMap<String, Object>> requestEntity = 
                new HttpEntity<>(body, headers);

            String response = restTemplate.postForObject(aiUrl, requestEntity, String.class);
            return response;

        } catch (Exception e) {
            return "Error connecting to AI service: " + e.getMessage();
        }
    }
}