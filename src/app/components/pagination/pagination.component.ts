import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pagination.component.html',
  styleUrls: ['./pagination.component.css']
})
export class PaginationComponent implements OnInit, OnChanges {
  @Input() totalItems = 0;
  @Input() itemsPerPage = 10;
  @Input() currentPage = 1;
  @Input() maxVisiblePages = 5;
  @Input() showFirstLast = true;
  @Input() showPreviousNext = true;
  @Input() showItemsInfo = true;

  @Output() pageChange = new EventEmitter<number>();
  @Output() itemsPerPageChange = new EventEmitter<number>();

  totalPages = 0;
  visiblePages: number[] = [];
  startItem = 0;
  endItem = 0;

  ngOnInit(): void {
    this.calculerPagination();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['totalItems'] || changes['itemsPerPage'] || changes['currentPage']) {
      this.calculerPagination();
    }
  }

  calculerPagination(): void {
    this.totalPages = Math.ceil(this.totalItems / this.itemsPerPage);
    this.currentPage = Math.max(1, Math.min(this.currentPage, this.totalPages));
    
    this.calculerPagesVisibles();
    this.calculerItemsAffichés();
  }

  calculerPagesVisibles(): void {
    const pages: number[] = [];
    const halfVisible = Math.floor(this.maxVisiblePages / 2);
    
    let startPage = Math.max(1, this.currentPage - halfVisible);
    let endPage = Math.min(this.totalPages, this.currentPage + halfVisible);
    
    // Ajuster si on est près du début ou de la fin
    if (endPage - startPage + 1 < this.maxVisiblePages) {
      if (startPage === 1) {
        endPage = Math.min(this.totalPages, startPage + this.maxVisiblePages - 1);
      } else {
        startPage = Math.max(1, endPage - this.maxVisiblePages + 1);
      }
    }
    
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    
    this.visiblePages = pages;
  }

  calculerItemsAffichés(): void {
    this.startItem = (this.currentPage - 1) * this.itemsPerPage + 1;
    this.endItem = Math.min(this.currentPage * this.itemsPerPage, this.totalItems);
  }

  allerAPage(page: number): void {
    if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
      this.currentPage = page;
      this.pageChange.emit(page);
      this.calculerPagination();
    }
  }

  pagePrecedente(): void {
    if (this.currentPage > 1) {
      this.allerAPage(this.currentPage - 1);
    }
  }

  pageSuivante(): void {
    if (this.currentPage < this.totalPages) {
      this.allerAPage(this.currentPage + 1);
    }
  }

  premierePage(): void {
    this.allerAPage(1);
  }

  dernierePage(): void {
    this.allerAPage(this.totalPages);
  }

  changerItemsParPage(nouveauNombre: number): void {
    if (nouveauNombre > 0 && nouveauNombre !== this.itemsPerPage) {
      this.itemsPerPage = nouveauNombre;
      this.currentPage = 1; // Retourner à la première page
      this.itemsPerPageChange.emit(nouveauNombre);
      this.calculerPagination();
    }
  }

  onItemsPerPageChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    if (target) {
      const nouveauNombre = parseInt(target.value, 10);
      this.changerItemsParPage(nouveauNombre);
    }
  }

  obtenirOptionsItemsParPage(): number[] {
    return [5, 10, 25, 50, 100];
  }

  estPageActive(page: number): boolean {
    return page === this.currentPage;
  }

  estPremierePage(): boolean {
    return this.currentPage === 1;
  }

  estDernierePage(): boolean {
    return this.currentPage === this.totalPages;
  }

  obtenirInfoItems(): string {
    if (this.totalItems === 0) {
      return 'Aucun élément';
    }
    
    return `${this.startItem}-${this.endItem} sur ${this.totalItems} éléments`;
  }
}
