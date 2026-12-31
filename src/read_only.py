import os

from flask import jsonify, request

# LAPEN moved to QuadraLivre: here people can only look, sign in and recover a password.
MESSAGE = 'O LAPEN agora usa o QuadraLivre, e aqui ficou só para consulta. Acesse app.quadralivre.club'

STILL_ALLOWED = {
    '/api/auth/login',
    '/api/auth/logout',
    '/api/auth/refresh',
    '/api/auth/verify',
    '/api/auth/forgot-password',
    '/api/auth/reset-password',
    '/api/auth/change-password',
    '/api/admin/logout',
    # Late notices from the payment provider.
    '/api/payments/webhook',
    '/api/webhooks/mercadopago',
}


def _is_production():
    return 'production' in (os.getenv('VERCEL_ENV'), os.getenv('FLASK_ENV'))


def refuse_changes():
    """Runs before every request. Only production is frozen, so previews and tests still work."""
    if request.method in ('GET', 'HEAD', 'OPTIONS') or not _is_production():
        return None
    if request.path.rstrip('/') in STILL_ALLOWED:
        return None
    return jsonify({'error': MESSAGE}), 403
