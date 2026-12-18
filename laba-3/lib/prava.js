export const ROL = {
  POLZOVATEL: 'user',
  ADMIN: 'admin',
}

export function mozhetRedaktirovat(rol) {
  return rol === ROL.POLZOVATEL || rol === ROL.ADMIN
}

export function mozhetUdaljat(rol) {
  return rol === ROL.ADMIN
}

export function nazvanieRoli(rol) {
  if (rol === ROL.ADMIN) {
    return 'Администратор'
  }

  if (rol === ROL.POLZOVATEL) {
    return 'Пользователь'
  }

  return 'Гость'
}
