package com.transformafuturos.impulsolocal.security;

public final class EmailMasker {

    private EmailMasker() {
    }

    public static String mascarar(String email) {
        if (email == null || email.isBlank()) {
            return "***";
        }
        int at = email.indexOf('@');
        if (at <= 0) {
            return "***";
        }
        String local = email.substring(0, at);
        String dominio = email.substring(at);
        return local.charAt(0) + "***" + dominio;
    }
}
