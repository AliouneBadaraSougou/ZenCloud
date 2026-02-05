import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ElementFilAriane } from '../../modeles/fichier.model';

@Component({
  selector: 'app-fil-ariane',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './fil-ariane.html',
  styleUrls: ['./fil-ariane.css']
})
export class FilArianeComponent {
  @Input() elements: ElementFilAriane[] = [];
  @Input() cheminActuel = '/';
  @Output() navigation = new EventEmitter<ElementFilAriane>();

  onNavigation(element: ElementFilAriane): void {
    this.navigation.emit(element);
  }

  obtenirIconeElement(element: ElementFilAriane): string {
    if (element.id === 'root' || element.chemin === '/') {
      return '🏠';
    }
    return '📁';
  }

  estDernierElement(index: number): boolean {
    return index === this.elements.length - 1;
  }
}