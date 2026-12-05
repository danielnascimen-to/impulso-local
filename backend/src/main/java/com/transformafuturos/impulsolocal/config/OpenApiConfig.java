package com.transformafuturos.impulsolocal.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    private static final String SECURITY_SCHEME_NAME = "bearerAuth";

    @Bean
    public OpenAPI impulsoLocalOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Impulso Local API")
                        .version("v1")
                        .description("API REST do projeto Impulso Local (ODS 4, 8 e 10) com autenticação JWT, RBAC, proteção BOLA e máscara LGPD."))
                .addSecurityItem(new SecurityRequirement().addList(SECURITY_SCHEME_NAME))
                .components(new Components()
                        .addSecuritySchemes(SECURITY_SCHEME_NAME, new SecurityScheme()
                                .name(SECURITY_SCHEME_NAME)
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")
                                .description("Cole apenas o accessToken retornado por /api/auth/login ou /api/auth/register.")));
    }
}
