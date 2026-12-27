package com.shatranjam.backend.news;

import java.net.http.HttpClient;
import java.time.Duration;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

@Configuration
public class NewsFeedConfiguration {
    @Bean(destroyMethod = "shutdown")
    ExecutorService newsFeedExecutor() {
        return Executors.newFixedThreadPool(3);
    }

    @Bean
    RestClient newsRestClient() {
        HttpClient httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(4))
                .followRedirects(HttpClient.Redirect.NORMAL)
                .build();
        JdkClientHttpRequestFactory requestFactory = new JdkClientHttpRequestFactory(httpClient);
        requestFactory.setReadTimeout(Duration.ofSeconds(15));
        return RestClient.builder()
                .requestFactory(requestFactory)
                .defaultHeader("User-Agent", "Shatranjam/1.0 (chess news feed reader)")
                .build();
    }
}
