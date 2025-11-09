package com.example.bffbackend.dto;

public class MessageResponse {
    private String message;
    private String japaneseMessage;

    public MessageResponse() {
    }

    public MessageResponse(String message, String japaneseMessage) {
        this.message = message;
        this.japaneseMessage = japaneseMessage;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getJapaneseMessage() {
        return japaneseMessage;
    }

    public void setJapaneseMessage(String japaneseMessage) {
        this.japaneseMessage = japaneseMessage;
    }
}

