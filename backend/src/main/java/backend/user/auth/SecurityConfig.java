package backend.user.auth;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        http
                .csrf(csrf -> csrf.disable())

                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/user/login",
                                "/api/user/create",
                                "/token/refresh",
                                "/photo/generate-pre-signed-url-to-upload",
                                "/photo/save-post-to-database",
                                "/photo/generate-pre-signed-url-to-retrieve-photo",
                                "/post-likes/send-like",
                                "/post-comments/send-comment")
                        .permitAll()

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/user/hello",
                                "/follow/connections/{userId}",
                                "/post-comments/comments")
                        .permitAll()

                        .requestMatchers(
                                HttpMethod.DELETE,
                                "/post-likes/remove-like/{likeId}")
                        .permitAll()

                        .anyRequest().authenticated())

                .sessionManagement(session -> session
                        .sessionCreationPolicy(
                                SessionCreationPolicy.STATELESS));

        return http.build();
    }
}