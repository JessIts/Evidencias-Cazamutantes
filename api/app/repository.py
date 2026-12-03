"""Repositorio con SQLAlchemy sobre PostgreSQL.

Contrato: find_all, find_by_id, create, delete. En los tests unitarios y de API
se reemplaza por el repositorio falso de tests/fakes.py, que cumple el mismo contrato.
"""

import os
from functools import cache

from sqlalchemy import String, create_engine, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column

DEFAULT_URL = "postgresql+psycopg://reto:reto@localhost:5584/rutas"


class Base(DeclarativeBase):
    pass


class Ruta(Base):
    __tablename__ = "rutas"

    id: Mapped[int] = mapped_column(primary_key=True)
    nombre_ruta: Mapped[str] = mapped_column(String(255))
    vehiculo_ruta: Mapped[str] = mapped_column(String(255))
    numero_ruta: Mapped[int]

    def to_dict(self) -> dict:
        return {"id": self.id, "nombre_ruta": self.nombre_ruta, "vehiculo_ruta": self.vehiculo_ruta, "numero_ruta": self.numero_ruta}


@cache
def get_engine():
    engine = create_engine(os.environ.get("DATABASE_URL", DEFAULT_URL))
    Base.metadata.create_all(engine)
    return engine


class SqlRepository:
    def __init__(self, session: Session):
        self.session = session

    def find_all(self) -> list[dict]:
        return [x.to_dict() for x in self.session.scalars(select(Ruta).order_by(Ruta.id))]

    def find_by_id(self, item_id: int) -> dict | None:
        item = self.session.get(Ruta, item_id)
        return item.to_dict() if item else None

    def create(self, data: dict) -> dict:
        item = Ruta(**data)
        self.session.add(item)
        self.session.commit()
        return item.to_dict()

    def delete(self, item_id: int) -> bool:
        item = self.session.get(Ruta, item_id)
        if item is None:
            return False
        self.session.delete(item)
        self.session.commit()
        return True
