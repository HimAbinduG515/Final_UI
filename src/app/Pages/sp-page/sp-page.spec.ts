import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SpPage } from './sp-page';

describe('SpPage', () => {
  let component: SpPage;
  let fixture: ComponentFixture<SpPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SpPage],
    }).compileComponents();

    fixture = TestBed.createComponent(SpPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
