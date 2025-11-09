package com.example.bffbackend.controller;

import com.example.bffbackend.dto.MessageResponse;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Enumeration;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class ApiController {

    private static final Logger logger = LoggerFactory.getLogger(ApiController.class);
    private final ObjectMapper objectMapper = new ObjectMapper();

    @GetMapping("/message")
    public MessageResponse getMessage(HttpServletRequest request) {
        // リクエスト情報のログ出力
        logger.info("========== [Backend] Request Received ==========");
        logger.info("[Backend] Method: {}", request.getMethod());
        logger.info("[Backend] Request URI: {}", request.getRequestURI());
        logger.info("[Backend] Query String: {}", request.getQueryString() != null ? request.getQueryString() : "none");
        logger.info("[Backend] Remote Address: {}", request.getRemoteAddr());
        logger.info("[Backend] Remote Host: {}", request.getRemoteHost());
        logger.info("[Backend] Remote Port: {}", request.getRemotePort());
        logger.info("[Backend] Protocol: {}", request.getProtocol());
        
        // リクエストヘッダーのログ出力
        logger.info("[Backend] Request Headers:");
        Enumeration<String> headerNames = request.getHeaderNames();
        while (headerNames.hasMoreElements()) {
            String headerName = headerNames.nextElement();
            String headerValue = request.getHeader(headerName);
            logger.info("  {}: {}", headerName, headerValue);
        }
        
        // レスポンスの生成
        MessageResponse response = new MessageResponse(
            "Hello from Spring Boot Backend!",
            "このメッセージはSpring Bootバックエンドから返されています。"
        );
        
        // レスポンス情報のログ出力
        logger.info("========== [Backend] Response ==========");
        try {
            String responseJson = objectMapper.writeValueAsString(response);
            logger.info("[Backend] Response Body: {}", responseJson);
            logger.info("[Backend] Response Status: 200 OK");
        } catch (Exception e) {
            logger.error("[Backend] Failed to serialize response: {}", e.getMessage());
            logger.info("[Backend] Response: message={}, japaneseMessage={}", 
                response.getMessage(), response.getJapaneseMessage());
        }
        logger.info("=========================================");
        
        return response;
    }
}

