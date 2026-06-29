package org.rajesh.chat_app.dto;


import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.security.Timestamp;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MessageDto {
    private String recipient;
    private String timestamp;
    private String type;
    private String user;
    private String message;
    private List<String> users;
}
