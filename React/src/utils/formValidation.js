export function validateOrder(values) {
  const errors = {};
  if (!values.name.trim()) errors.name = 'Укажите ваше имя.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = 'Введите корректный e-mail.';
  const digits = values.phone.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) errors.phone = 'Телефон должен содержать от 10 до 15 цифр.';
  if (!values.product) errors.product = 'Выберите программу или рацион.';
  if (!values.agree) errors.agree = 'Необходимо согласие на обработку данных.';
  return errors;
}
