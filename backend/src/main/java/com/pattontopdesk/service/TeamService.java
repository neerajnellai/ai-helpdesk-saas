package com.pattontopdesk.service;

import com.pattontopdesk.dto.request.CreateTeamRequest;
import com.pattontopdesk.dto.response.TeamResponse;
import com.pattontopdesk.entity.Team;
import com.pattontopdesk.exception.BadRequestException;
import com.pattontopdesk.exception.ResourceNotFoundException;
import com.pattontopdesk.repository.TeamRepository;
import com.pattontopdesk.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class TeamService {

    private final TeamRepository teamRepository;
    private final UserRepository userRepository;

    public List<TeamResponse> findAll() {
        return teamRepository.findAll().stream().map(this::toResponse).toList();
    }

    public TeamResponse findById(Long id) {
        return toResponse(getTeam(id));
    }

    public TeamResponse create(CreateTeamRequest req) {
        if (teamRepository.existsByName(req.getName())) {
            throw new BadRequestException("Team already exists: " + req.getName());
        }
        Team team = Team.builder()
                .name(req.getName())
                .description(req.getDescription())
                .build();
        return toResponse(teamRepository.save(team));
    }

    public TeamResponse update(Long id, CreateTeamRequest req) {
        Team team = getTeam(id);
        if (req.getName() != null) team.setName(req.getName());
        if (req.getDescription() != null) team.setDescription(req.getDescription());
        return toResponse(teamRepository.save(team));
    }

    public void delete(Long id) {
        if (!teamRepository.existsById(id)) throw new ResourceNotFoundException("Team", id);
        teamRepository.deleteById(id);
    }

    public TeamResponse toResponse(Team t) {
        int memberCount = userRepository.findByTeamId(t.getId()).size();
        return TeamResponse.builder()
                .id(t.getId())
                .name(t.getName())
                .description(t.getDescription())
                .memberCount(memberCount)
                .createdAt(t.getCreatedAt())
                .build();
    }

    private Team getTeam(Long id) {
        return teamRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Team", id));
    }
}
