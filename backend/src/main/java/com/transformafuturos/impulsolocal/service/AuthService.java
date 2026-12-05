package com.transformafuturos.impulsolocal.service;

import com.transformafuturos.impulsolocal.dto.AuthResponse;
import com.transformafuturos.impulsolocal.dto.LoginRequest;
import com.transformafuturos.impulsolocal.dto.RegisterRequest;
import com.transformafuturos.impulsolocal.dto.UsuarioResponse;
import com.transformafuturos.impulsolocal.exception.ConflitoException;
import com.transformafuturos.impulsolocal.exception.CredenciaisInvalidasException;
import com.transformafuturos.impulsolocal.exception.RecursoNaoEncontradoException;
import com.transformafuturos.impulsolocal.model.Role;
import com.transformafuturos.impulsolocal.model.Usuario;
import com.transformafuturos.impulsolocal.repository.UsuarioRepository;
import com.transformafuturos.impulsolocal.security.ContextoAutenticacao;
import com.transformafuturos.impulsolocal.security.TokenJwtService;
import com.transformafuturos.impulsolocal.security.UsuarioPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.Period;
import java.time.ZoneId;

@Service
public class AuthService {

    private static final int IDADE_MINIMA = 18;
    private static final ZoneId ZONA_BRASIL = ZoneId.of("America/Sao_Paulo");

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final TokenJwtService tokenJwtService;
    private final ContextoAutenticacao contextoAutenticacao;

    public AuthService(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder,
            TokenJwtService tokenJwtService,
            ContextoAutenticacao contextoAutenticacao
    ) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenJwtService = tokenJwtService;
        this.contextoAutenticacao = contextoAutenticacao;
    }

    @Transactional
    public AuthResponse registrar(RegisterRequest request) {
        validarMaioridade(request.dataNascimento());

        String email = request.email().trim().toLowerCase();
        if (usuarioRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflitoException("Já existe uma conta cadastrada com este e-mail.");
        }

        Usuario usuario = new Usuario();
        usuario.setNome(request.nome().trim());
        usuario.setEmail(email);
        usuario.setSenhaHash(passwordEncoder.encode(request.senha()));
        usuario.setDataNascimento(request.dataNascimento());
        usuario.setRole(Role.ROLE_USER);
        usuario.setAtivo(true);

        Usuario salvo = usuarioRepository.save(usuario);
        UsuarioPrincipal principal = new UsuarioPrincipal(salvo);
        String token = tokenJwtService.gerarToken(principal);

        return AuthResponse.bearer(
                token,
                tokenJwtService.getExpirationMs(),
                UsuarioResponse.fromEntity(salvo)
        );
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String email = request.email().trim().toLowerCase();

        Usuario usuario = usuarioRepository.findByEmailIgnoreCase(email)
                .filter(Usuario::isAtivo)
                .filter(u -> passwordEncoder.matches(request.senha(), u.getSenhaHash()))
                .orElseThrow(() -> new CredenciaisInvalidasException("E-mail ou senha inválidos."));

        UsuarioPrincipal principal = new UsuarioPrincipal(usuario);
        String token = tokenJwtService.gerarToken(principal);

        return AuthResponse.bearer(
                token,
                tokenJwtService.getExpirationMs(),
                UsuarioResponse.fromEntity(usuario)
        );
    }

    @Transactional(readOnly = true)
    public UsuarioResponse me() {
        UsuarioPrincipal principal = contextoAutenticacao.obterUsuarioLogado()
                .orElseThrow(() -> new CredenciaisInvalidasException("Usuário não autenticado."));

        Usuario usuario = usuarioRepository.findById(principal.getId())
                .orElseThrow(() -> new RecursoNaoEncontradoException("Usuário não encontrado."));

        return UsuarioResponse.fromEntity(usuario);
    }

    private void validarMaioridade(LocalDate dataNascimento) {
        LocalDate hoje = LocalDate.now(ZONA_BRASIL);
        int idade = Period.between(dataNascimento, hoje).getYears();
        if (idade < IDADE_MINIMA) {
            throw new IllegalArgumentException("O cadastro é permitido apenas para maiores de 18 anos.");
        }
    }
}
