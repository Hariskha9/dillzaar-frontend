import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, NavigationEnd, RouterOutlet , Router} from '@angular/router';
import { SeoService } from './core/services/seo/seo.service';
import { filter } from 'rxjs';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  protected readonly title = signal('khani');

   constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private seoService: SeoService
  ) {}

  ngOnInit(): void {

    this.router.events
      .pipe(
        filter(event => event instanceof NavigationEnd)
      )
      .subscribe(() => {

        let route = this.activatedRoute;

        while (route.firstChild) {
          route = route.firstChild;
        }

        const seo = route.snapshot.data['seo'];

        if (seo) {
          this.seoService.update({
            ...seo,
            url: this.router.url.split('?')[0].split('#')[0]
          });
        }

      });

  }


  
}
