package org.rajesh.chat_app.websocket;

import org.rajesh.chat_app.dto.MessageDto;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class ChatHandler extends TextWebSocketHandler {

    private final Map<String, WebSocketSession> users =
            new ConcurrentHashMap<>();

    private final ObjectMapper objectMapper =
            new ObjectMapper();

    @Override
    public void afterConnectionEstablished(
            WebSocketSession session) {

        System.out.println(
                "Connected : " + session.getId()
        );
    }

    @Override
    protected void handleTextMessage(
            WebSocketSession session,
            TextMessage message) throws Exception {

        MessageDto chatMessage =
                objectMapper.readValue(
                        message.getPayload(),
                        MessageDto.class
                );

        switch (chatMessage.getType()) {

            case "JOIN" ->
                    handleJoin(session, chatMessage);

            case "CHAT" -> {
                chatMessage.setTimestamp(
                        getCurrentTime()
                );
                broadcast(chatMessage);
            }

            case "PRIVATE" -> {
                chatMessage.setTimestamp(
                        getCurrentTime()
                );
                sendPrivateMessage(chatMessage);
            }
        }
    }

    private void handleJoin(
            WebSocketSession session,
            MessageDto chatMessage)
            throws Exception {

        String username =
                chatMessage.getUser();

        if (users.containsKey(username)) {

            MessageDto errorMessage =
                    new MessageDto();

            errorMessage.setType("ERROR");
            errorMessage.setMessage(
                    "Username already in use"
            );

            session.sendMessage(
                    new TextMessage(
                            objectMapper.writeValueAsString(
                                    errorMessage
                            )
                    )
            );

            session.close();
            return;
        }

        users.put(username, session);

        session.getAttributes()
                .put("username", username);

        MessageDto joinEvent =
                new MessageDto();

        joinEvent.setType("JOIN");
        joinEvent.setUser(username);
        joinEvent.setMessage("joined the chat");
        joinEvent.setTimestamp(
                getCurrentTime()
        );

        broadcast(joinEvent);
        userListBroadcast();
    }

    @Override
    public void afterConnectionClosed(
            WebSocketSession session,
            CloseStatus status)
            throws Exception {

        String username =
                (String) session
                        .getAttributes()
                        .get("username");

        if (username != null) {

            users.remove(username);

            MessageDto leaveEvent =
                    new MessageDto();

            leaveEvent.setType("LEAVE");
            leaveEvent.setUser(username);
            leaveEvent.setMessage("left the chat");
            leaveEvent.setTimestamp(
                    getCurrentTime()
            );

            broadcast(leaveEvent);
            userListBroadcast();
        }

        System.out.println(
                "Disconnected : " + session.getId()
        );
    }

    private void broadcast(
            MessageDto message)
            throws IOException {

        String json =
                objectMapper.writeValueAsString(
                        message
                );

        for (WebSocketSession ws : users.values()) {

            if (ws.isOpen()) {

                ws.sendMessage(
                        new TextMessage(json)
                );
            }
        }
    }

    private void userListBroadcast()
            throws IOException {

        MessageDto userListMessage =
                new MessageDto();

        userListMessage.setType(
                "USER_LIST"
        );

        userListMessage.setUsers(
                users.keySet()
                        .stream()
                        .sorted()
                        .toList()
        );

        broadcast(userListMessage);
    }

    private void sendPrivateMessage(
            MessageDto message)
            throws Exception {

        String json =
                objectMapper.writeValueAsString(
                        message
                );

        WebSocketSession target =
                users.get(
                        message.getRecipient()
                );

        if (target != null &&
                target.isOpen()) {

            target.sendMessage(
                    new TextMessage(json)
            );
        }
    }

    private String getCurrentTime() {

        return LocalTime.now()
                .format(
                        DateTimeFormatter.ofPattern(
                                "hh:mm a"
                        )
                );
    }
}