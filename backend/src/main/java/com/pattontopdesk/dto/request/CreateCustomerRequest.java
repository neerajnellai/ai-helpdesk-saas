package com.pattontopdesk.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateCustomerRequest {
    @Email @NotBlank
    private String email;
    @NotBlank
    private String name;
    private String phone;
    private String company;
}
