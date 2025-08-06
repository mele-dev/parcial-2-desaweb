import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class WebsocketService {
  public carrito = signal<string | undefined>('');
  public usuario = signal<string | undefined>('');
  public compras = signal<string | undefined>('');
  public login = signal<string | undefined>('');

  constructor() {
    this.wsOnMessage();
  }

  wsOnMessage() {
    const webSocket = new WebSocket(`ws://localhost/backend/`);

    webSocket.onmessage = (event) =>   {
      console.log(`el ws manda: `, { event });
      console.log(`lo que seteo: `, event.data);
      if (
        event.data.includes(`carrito`) ||
        event.data.includes(`borrado`) ||
        event.data.includes(`login`) ||
        event.data.includes(`new quantity`)
      ) {
        this.carrito.set(event.data);
      }
      if (event.data.includes(`usuario`)) {
        this.usuario.set(event.data);
      }
      if (event.data.includes(`compra`)) {
        this.compras.set(event.data);
      }
      if (event.data.includes(`login`)) {
        this.login.set(event.data);
      }
    };
  }
}
