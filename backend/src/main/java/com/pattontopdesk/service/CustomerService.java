package com.pattontopdesk.service;

import com.pattontopdesk.dto.request.CreateCustomerRequest;
import com.pattontopdesk.dto.request.UpdateCustomerRequest;
import com.pattontopdesk.dto.response.CustomerResponse;
import com.pattontopdesk.dto.response.PageResponse;
import com.pattontopdesk.entity.Customer;
import com.pattontopdesk.exception.BadRequestException;
import com.pattontopdesk.exception.ResourceNotFoundException;
import com.pattontopdesk.repository.CustomerRepository;
import com.pattontopdesk.repository.TicketRepository;
import com.pattontopdesk.enums.TicketStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final TicketRepository ticketRepository;

    public PageResponse<CustomerResponse> findAll(String query, Pageable pageable) {
        Page<Customer> page = (query != null && !query.isBlank())
                ? customerRepository.search(query, pageable)
                : customerRepository.findAll(pageable);
        return toPageResponse(page);
    }

    public CustomerResponse findById(Long id) {
        return toResponse(getCustomer(id));
    }

    public CustomerResponse create(CreateCustomerRequest req) {
        if (customerRepository.existsByEmail(req.getEmail())) {
            throw new BadRequestException("Customer with email already exists: " + req.getEmail());
        }
        Customer customer = Customer.builder()
                .email(req.getEmail())
                .name(req.getName())
                .phone(req.getPhone())
                .company(req.getCompany())
                .build();
        return toResponse(customerRepository.save(customer));
    }

    public CustomerResponse update(Long id, UpdateCustomerRequest req) {
        Customer customer = getCustomer(id);
        if (req.getName() != null) customer.setName(req.getName());
        if (req.getPhone() != null) customer.setPhone(req.getPhone());
        if (req.getCompany() != null) customer.setCompany(req.getCompany());
        if (req.getAvatarUrl() != null) customer.setAvatarUrl(req.getAvatarUrl());
        return toResponse(customerRepository.save(customer));
    }

    public void delete(Long id) {
        if (!customerRepository.existsById(id)) throw new ResourceNotFoundException("Customer", id);
        customerRepository.deleteById(id);
    }

    public CustomerResponse toResponse(Customer c) {
        long openTickets = ticketRepository.countByStatus(TicketStatus.OPEN);
        return CustomerResponse.builder()
                .id(c.getId())
                .email(c.getEmail())
                .name(c.getName())
                .phone(c.getPhone())
                .company(c.getCompany())
                .avatarUrl(c.getAvatarUrl())
                .createdAt(c.getCreatedAt())
                .openTickets(openTickets)
                .build();
    }

    private Customer getCustomer(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer", id));
    }

    private PageResponse<CustomerResponse> toPageResponse(Page<Customer> page) {
        return PageResponse.<CustomerResponse>builder()
                .content(page.getContent().stream().map(this::toResponse).toList())
                .page(page.getNumber())
                .size(page.getSize())
                .totalElements(page.getTotalElements())
                .totalPages(page.getTotalPages())
                .last(page.isLast())
                .build();
    }
}
