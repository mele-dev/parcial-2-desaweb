import { Component, inject, OnInit, resource } from '@angular/core';
import { IonContent, IonGrid, IonRow, IonCol } from "@ionic/angular/standalone";
import { ProductCardComponent } from "src/app/components/product-card/product-card.component";
import { ProductService } from 'src/app/services/product.service';

@Component({
  selector: 'app-novedades',
  templateUrl: './novedades.component.html',
  styleUrls: ['./novedades.component.scss'],
  imports: [IonContent, IonGrid, IonRow, IonCol, ProductCardComponent],
})
export class NovedadesComponent  implements OnInit {
  private readonly productsService = inject(ProductService);

  public readonly hotProducts = resource({
    loader: async () => {
      return await this.productsService.getHotProducts();
    }
  });

  constructor() { }

  ngOnInit() {}

}
