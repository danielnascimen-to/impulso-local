package com.transformafuturos.impulsolocal.config;

import com.transformafuturos.impulsolocal.model.Role;
import com.transformafuturos.impulsolocal.model.Usuario;
import com.transformafuturos.impulsolocal.repository.UsuarioRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;

@Component
public class AdminBootstrap implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminBootstrap.class);

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.nome:Administrador Impulso Local}")
    private String adminNome;

    @Value("${app.admin.email:}")
    private String adminEmail;

    @Value("${app.admin.password:}")
    private String adminPassword;

    @Value("${app.admin.data-nascimento:1990-01-01}")
    private String adminDataNascimento;

    public AdminBootstrap(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (adminEmail == null || adminEmail.isBlank() || adminPassword == null || adminPassword.isBlank()) {
            log.info("ADMIN_EMAIL ou ADMIN_PASSWORD não configurados. Pulando bootstrap de administrador.");
            return;
        }

        String emailNormalizado = adminEmail.trim().toLowerCase();
        Usuario admin = usuarioRepository.findByEmailIgnoreCase(emailNormalizado)
                .orElseGet(Usuario::new);

        boolean novo = admin.getId() == null;
        if (novo) {
            admin.setNome(adminNome.trim());
            admin.setEmail(emailNormalizado);
            admin.setDataNascimento(LocalDate.parse(adminDataNascimento.trim()));
        }

        admin.setSenhaHash(passwordEncoder.encode(adminPassword));
        admin.setRole(Role.ROLE_ADMIN);
        admin.setAtivo(true);

        usuarioRepository.save(admin);
        log.info(
                novo ? "Conta inicial ROLE_ADMIN criada para {}." : "Credenciais ROLE_ADMIN sincronizadas para {}.",
                emailNormalizado
        );
    }
}
