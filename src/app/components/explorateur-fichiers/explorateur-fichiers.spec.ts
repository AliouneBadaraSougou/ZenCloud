import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExplorateurFichiers } from './explorateur-fichiers';

describe('ExplorateurFichiers', () => {
  let component: ExplorateurFichiers;
  let fixture: ComponentFixture<ExplorateurFichiers>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExplorateurFichiers]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ExplorateurFichiers);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
