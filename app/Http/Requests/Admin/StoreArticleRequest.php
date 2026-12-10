<?php

namespace App\Http\Requests\Admin;

use App\Models\Article;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class StoreArticleRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return (bool) $this->user()?->is_admin;
    }

    /**
     * Prepare the data for validation.
     */
    protected function prepareForValidation(): void
    {
        $slug = $this->input('slug');
        $coverImageUrl = $this->input('cover_image_url');

        $normalized = [
            'slug' => is_string($slug) && trim($slug) !== '' ? trim($slug) : null,
            'cover_image_url' => is_string($coverImageUrl) && trim($coverImageUrl) !== '' ? trim($coverImageUrl) : null,
        ];

        if ($this->has('is_published')) {
            $rawPublished = $this->input('is_published');

            if (in_array($rawPublished, ['true', 'false', '1', '0', 1, 0, true, false], true)) {
                $normalized['is_published'] = $this->boolean('is_published');
            }
        }

        if ($this->has('remove_cover_image')) {
            $rawRemove = $this->input('remove_cover_image');

            if ($rawRemove === '' || $rawRemove === null) {
                $normalized['remove_cover_image'] = false;
            } elseif (in_array($rawRemove, ['true', 'false', '1', '0', 1, 0, true, false], true)) {
                $normalized['remove_cover_image'] = $this->boolean('remove_cover_image');
            }
        }

        $this->merge($normalized);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:180'],
            'slug' => ['nullable', 'string', 'max:200', 'regex:/^[a-z0-9-]+$/', Rule::unique('articles', 'slug')],
            'category' => ['required', 'string', 'max:60'],
            'excerpt' => ['required', 'string', 'max:320'],
            'content' => ['required', 'string', 'min:20'],
            'layout' => ['required', 'string', Rule::in(Article::LAYOUTS)],
            'cover_image_file' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'cover_image_url' => [
                'nullable',
                'string',
                'max:500',
                function (string $attribute, mixed $value, Closure $fail): void {
                    if (! is_string($value) || $value === '') {
                        return;
                    }

                    $hasValidPrefix = str_starts_with($value, 'http://')
                        || str_starts_with($value, 'https://')
                        || str_starts_with($value, '/');

                    if (! $hasValidPrefix) {
                        $fail('URL gambar cover harus diawali dengan http://, https://, atau /.');
                    }
                },
            ],
            'remove_cover_image' => ['nullable', 'boolean'],
            'is_published' => ['required', 'boolean'],
        ];
    }

    /**
     * Get the validated attributes ready for persisting an Article model.
     *
     * @return array<string, mixed>
     */
    public function articleAttributes(?Article $existing = null): array
    {
        if ($existing === null) {
            $routeArticle = $this->route('article');
            $existing = $routeArticle instanceof Article ? $routeArticle : null;
        }

        /** @var array<string, mixed> $validated */
        $validated = $this->validated();

        $title = trim((string) $validated['title']);
        $requestedSlug = isset($validated['slug']) && is_string($validated['slug']) && $validated['slug'] !== ''
            ? $validated['slug']
            : null;
        $isPublished = (bool) $validated['is_published'];

        $publishedAt = $existing?->published_at;

        if ($isPublished && $publishedAt === null) {
            $publishedAt = now();
        }

        return [
            'title' => $title,
            'slug' => $this->resolveUniqueSlug($requestedSlug, $title, $existing?->id),
            'category' => trim((string) $validated['category']),
            'excerpt' => trim((string) $validated['excerpt']),
            'content' => trim((string) $validated['content']),
            'layout' => (string) $validated['layout'],
            'is_published' => $isPublished,
            'published_at' => $publishedAt,
        ];
    }

    /**
     * Resolve a unique slug from the requested slug or generated from the article title.
     */
    protected function resolveUniqueSlug(?string $requestedSlug, string $title, ?int $ignoreArticleId = null): string
    {
        $base = Str::limit(Str::slug($requestedSlug ?? $title), 190, '');

        if ($base === '') {
            $base = 'artikel-javamifi';
        }

        $candidate = $base;
        $suffix = 2;

        while (
            Article::query()
                ->where('slug', $candidate)
                ->when($ignoreArticleId !== null, fn ($query) => $query->where('id', '!=', $ignoreArticleId))
                ->exists()
        ) {
            $candidate = "{$base}-{$suffix}";
            $suffix++;
        }

        return $candidate;
    }
}
