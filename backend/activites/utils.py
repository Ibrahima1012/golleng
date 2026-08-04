from .models import JournalActivite


def enregistrer_activite(boutique, utilisateur, type_action, description):
    if boutique is None:
        return
    JournalActivite.objects.create(
        boutique=boutique,
        utilisateur=utilisateur,
        type_action=type_action,
        description=description,
    )