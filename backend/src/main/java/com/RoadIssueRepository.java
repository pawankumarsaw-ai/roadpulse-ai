package com.roadpulse.backend;

import org.springframework.data.jpa.repository.JpaRepository;

public interface RoadIssueRepository extends JpaRepository<RoadIssue, Long> {
}