# веб-фреймворк для системы управления электротехническим оборудованием по варианту 21

## Сущности

### Электронный компонент
```json
{
  "id": number,
  "name": string,
  "type": string,
  "specifications": Array<string>,
  "voltage": number,
  "isAnalog": boolean,
  "manufactureDate": string (Date),
  "price": number
}