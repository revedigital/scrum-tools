/**
 * Maps Firebase Auth error codes to clear, actionable French user messages
 * without leaking account existence on credential failures.
 */
export function formatAuthError(error, hostname = '') {
  const code = typeof error?.code === 'string' ? error.code : '';
  const cleanHost = typeof hostname === 'string' ? hostname.trim() : '';

  switch (code) {
    case 'auth/unauthorized-domain':
      return cleanHost
        ? `Domaine non autorisé dans Firebase (${cleanHost}). Ajoutez-le dans Firebase Console → Authentication → Settings → Authorized domains, ou connectez-vous par email et mot de passe.`
        : 'Domaine non autorisé dans Firebase. Ajoutez ce domaine dans Firebase Console → Authentication → Settings → Authorized domains, ou connectez-vous par email et mot de passe.';

    case 'auth/operation-not-allowed':
      return 'Ce mode de connexion n’est pas activé sur le projet Firebase. Utilisez Google ou votre adresse email.';

    case 'auth/popup-blocked':
      return 'La fenêtre de connexion a été bloquée par le navigateur. Autorisez les pop-ups ou ouvrez l’application dans un nouvel onglet.';

    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Connexion annulée : la fenêtre a été fermée avant la fin.';

    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
    case 'auth/invalid-email':
      return 'Email ou mot de passe incorrect.';

    case 'auth/email-already-in-use':
      return 'Impossible de créer le compte avec cette adresse. Essayez de vous connecter ou de réinitialiser votre mot de passe.';

    case 'auth/weak-password':
      return 'Le mot de passe doit contenir au moins 6 caractères.';

    case 'auth/too-many-requests':
      return 'Trop de tentatives. Patientez quelques instants avant de réessayer.';

    case 'auth/account-exists-with-different-credential':
      return 'Un compte existe déjà avec cette adresse via un autre mode de connexion.';

    case 'auth/network-request-failed':
      return 'Erreur réseau : impossible de joindre le service d’authentification.';

    case 'auth/invalid-api-key':
    case 'auth/configuration-not-found':
      return 'Configuration Firebase incomplète pour cet environnement.';

    default:
      return 'Cette opération a échoué. Vérifiez vos informations ou réessayez.';
  }
}
