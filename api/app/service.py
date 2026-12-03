"""Reglas de negocio de: Rutas (transporte-escolar).

No sabe nada de HTTP ni de la BD: recibe el repositorio y el notificador por
parámetro, así se pueden reemplazar por dobles de prueba.
"""

import logging

logger = logging.getLogger(__name__)

MAX_NUMERO_RUTA = 1000


class ValidationError(Exception):
    pass


class NotFoundError(Exception):
    pass


def validate_ruta(data: dict) -> dict:
    nombre_ruta = (data.get("nombre_ruta") or "").strip()
    vehiculo_ruta = (data.get("vehiculo_ruta") or "").strip()
    if not nombre_ruta:
        raise ValidationError("nombre_ruta is required")
    if not vehiculo_ruta:
        raise ValidationError("vehiculo_ruta is required")
    if data["numero_ruta"] < 0:
        raise ValidationError("numero_ruta cannot be negative")
    if data["numero_ruta"] > MAX_NUMERO_RUTA:
        raise ValidationError(f"numero_ruta cannot be greater than {MAX_NUMERO_RUTA}")
    return {"nombre_ruta": nombre_ruta, "vehiculo_ruta": vehiculo_ruta, "numero_ruta": data["numero_ruta"]}


class RutasService:
    def __init__(self, repository, notifier):
        self.repository = repository
        self.notifier = notifier

    def list(self) -> list[dict]:
        return self.repository.find_all()

    def get(self, item_id: int) -> dict:
        item = self.repository.find_by_id(item_id)
        if item is None:
            raise NotFoundError("ruta not found")
        return item

    def create(self, data: dict) -> dict:
        item = self.repository.create(validate_ruta(data))
        # Si la notificación falla, el registro ya quedó guardado: se registra el error y se sigue
        try:
            self.notifier.ruta_created(item)
        except Exception as error:
            logger.warning("No se pudo notificar el registro %s: %s", item["id"], error)
        return item

    def remove(self, item_id: int) -> None:
        if not self.repository.delete(item_id):
            raise NotFoundError("ruta not found")
