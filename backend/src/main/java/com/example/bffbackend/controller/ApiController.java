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

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class ApiController {

    private static final Logger logger = LoggerFactory.getLogger(ApiController.class);
    private final ObjectMapper objectMapper = new ObjectMapper();

    @GetMapping("/message")
    public MessageResponse getMessage(HttpServletRequest request) {
        long startTime = System.currentTimeMillis();
        
        // リクエスト情報をまとめてログ出力
        try {
            Map<String, Object> requestInfo = new HashMap<>();
            requestInfo.put("method", request.getMethod());
            requestInfo.put("uri", request.getRequestURI());
            requestInfo.put("queryString", request.getQueryString() != null ? request.getQueryString() : "");
            requestInfo.put("remoteAddress", request.getRemoteAddr());
            requestInfo.put("remoteHost", request.getRemoteHost());
            requestInfo.put("remotePort", request.getRemotePort());
            requestInfo.put("protocol", request.getProtocol());
            
            // ヘッダー情報をまとめる
            Map<String, String> headers = new HashMap<>();
            request.getHeaderNames().asIterator().forEachRemaining(headerName -> 
                headers.put(headerName, request.getHeader(headerName))
            );
            requestInfo.put("headers", headers);
            
            String requestJson = objectMapper.writerWithDefaultPrettyPrinter()
                .writeValueAsString(requestInfo);
            
            logger.info("\n" + 
                "═════════════════════════════════════════════════════════════════\n" +
                "                    [Backend] REQUEST RECEIVED\n" +
                "═════════════════════════════════════════════════════════════════\n" +
                "{}\n" +
                "═════════════════════════════════════════════════════════════════",
                requestJson);
        } catch (Exception e) {
            logger.warn("[Backend] Failed to log request info: {}", e.getMessage());
        }
        
        // レスポンスの生成
        MessageResponse response = new MessageResponse(
            "Hello from Spring Boot Backend!",
            "このメッセージはSpring Bootバックエンドから返されています。"
        );
        
        // レスポンス情報をまとめてログ出力
        long processingTime = System.currentTimeMillis() - startTime;
        try {
            Map<String, Object> responseInfo = new HashMap<>();
            responseInfo.put("status", 200);
            responseInfo.put("statusText", "OK");
            responseInfo.put("processingTimeMs", processingTime);
            responseInfo.put("body", Map.of(
                "message", response.getMessage(),
                "japaneseMessage", response.getJapaneseMessage()
            ));
            
            String responseJson = objectMapper.writerWithDefaultPrettyPrinter()
                .writeValueAsString(responseInfo);
            
            logger.info("\n" + 
                "═════════════════════════════════════════════════════════════════\n" +
                "                    [Backend] RESPONSE SENT                      \n" +
                "═════════════════════════════════════════════════════════════════\n" +
                "{}\n" +
                "═════════════════════════════════════════════════════════════════",
                responseJson);
        } catch (Exception e) {
            logger.error("[Backend] Failed to log response info: {}", e.getMessage());
            logger.info("[Backend] Response: status=200, message={}, japaneseMessage={}, processingTimeMs={}", 
                response.getMessage(), response.getJapaneseMessage(), processingTime);
        }
        
        return response;
    }
}

