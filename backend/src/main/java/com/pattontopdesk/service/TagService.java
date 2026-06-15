package com.pattontopdesk.service;

import com.pattontopdesk.dto.request.CreateTagRequest;
import com.pattontopdesk.dto.response.TagResponse;
import com.pattontopdesk.entity.Tag;
import com.pattontopdesk.exception.BadRequestException;
import com.pattontopdesk.exception.ResourceNotFoundException;
import com.pattontopdesk.repository.TagRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class TagService {

    private final TagRepository tagRepository;

    public List<TagResponse> findAll() {
        return tagRepository.findAll().stream().map(this::toResponse).toList();
    }

    public TagResponse create(CreateTagRequest req) {
        if (tagRepository.findByName(req.getName()).isPresent()) {
            throw new BadRequestException("Tag already exists: " + req.getName());
        }
        Tag tag = Tag.builder()
                .name(req.getName())
                .color(req.getColor() != null ? req.getColor() : "#6366f1")
                .build();
        return toResponse(tagRepository.save(tag));
    }

    public void delete(Long id) {
        if (!tagRepository.existsById(id)) throw new ResourceNotFoundException("Tag", id);
        tagRepository.deleteById(id);
    }

    public TagResponse toResponse(Tag t) {
        return TagResponse.builder()
                .id(t.getId())
                .name(t.getName())
                .color(t.getColor())
                .build();
    }
}
