package com.pattontopdesk.dto.request;

import lombok.Data;

@Data
public class UpdateCustomerRequest {
    private String name;
    private String phone;
    private String company;
    private String avatarUrl;
}
