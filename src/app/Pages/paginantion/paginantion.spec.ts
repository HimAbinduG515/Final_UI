import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Paginantion } from './paginantion';

describe('Paginantion', () => {
  let component: Paginantion;
  let fixture: ComponentFixture<Paginantion>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Paginantion],
    }).compileComponents();

    fixture = TestBed.createComponent(Paginantion);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
