<?php

namespace App\Http\Controllers\Web\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreArticleRequest;
use App\Http\Requests\Admin\UpdateArticleRequest;
use App\Models\Article;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class AdminArticleController extends Controller
{
    /**
     * Display the What's New articles management page.
     */
    public function index(): Response
    {
        $articles = Article::query()
            ->latest('id')
            ->get()
            ->map(fn (Article $article): array => $this->serializeArticle($article))
            ->values()
            ->all();

        return Inertia::render('admin/articles/index', [
            'articles' => $articles,
        ]);
    }

    /**
     * Display the form for creating a new article.
     */
    public function create(): Response
    {
        return Inertia::render('admin/articles/create');
    }

    /**
     * Store a newly created article in storage.
     */
    public function store(StoreArticleRequest $request): RedirectResponse
    {
        $attributes = $request->articleAttributes();
        $attributes['cover_image'] = $this->resolveCoverImage($request);

        $article = Article::query()->create($attributes);

        return to_route('admin.articles.index')
            ->with('success', "Artikel \"{$article->title}\" berhasil ditambahkan.");
    }

    /**
     * Display the form for editing the specified article.
     */
    public function edit(Article $article): Response
    {
        return Inertia::render('admin/articles/edit', [
            'article' => $this->serializeArticle($article),
        ]);
    }

    /**
     * Update the specified article in storage.
     */
    public function update(UpdateArticleRequest $request, Article $article): RedirectResponse
    {
        $attributes = $request->articleAttributes($article);
        $attributes['cover_image'] = $this->resolveCoverImage($request, $article);

        $article->update($attributes);

        return to_route('admin.articles.index')
            ->with('success', "Artikel \"{$article->title}\" berhasil diperbarui.");
    }

    /**
     * Toggle the publish status of the specified article.
     */
    public function toggle(Article $article): RedirectResponse
    {
        $nextPublished = ! $article->is_published;

        $updates = [
            'is_published' => $nextPublished,
        ];

        if ($nextPublished && $article->published_at === null) {
            $updates['published_at'] = now();
        }

        $article->update($updates);

        $statusLabel = $nextPublished ? 'dipublikasikan' : 'disimpan sebagai draft';

        return back()->with('success', "Artikel \"{$article->title}\" berhasil {$statusLabel}.");
    }

    /**
     * Remove the specified article and any local cover image from storage.
     */
    public function destroy(Article $article): RedirectResponse
    {
        $this->deleteLocalCoverImage($article);

        $articleTitle = $article->title;
        $article->delete();

        return back()->with('success', "Artikel \"{$articleTitle}\" berhasil dihapus.");
    }

    /**
     * Resolve the cover image path or URL for storing or updating an article.
     */
    private function resolveCoverImage(StoreArticleRequest $request, ?Article $existing = null): ?string
    {
        $uploadedFile = $request->file('cover_image_file');

        if ($uploadedFile instanceof UploadedFile) {
            $storedPath = Storage::disk('public')->putFile('articles', $uploadedFile);

            if ($existing !== null) {
                $this->deleteLocalCoverImage($existing);
            }

            return is_string($storedPath) ? $storedPath : null;
        }

        if ($request->boolean('remove_cover_image')) {
            if ($existing !== null) {
                $this->deleteLocalCoverImage($existing);
            }

            return null;
        }

        $coverImageUrl = $request->validated('cover_image_url');

        if (is_string($coverImageUrl) && $coverImageUrl !== '') {
            if ($existing !== null && $existing->isLocalStorageImage() && $coverImageUrl === $existing->resolveCoverImageUrl()) {
                return $existing->cover_image;
            }

            if ($existing !== null) {
                $this->deleteLocalCoverImage($existing);
            }

            return $coverImageUrl;
        }

        return $existing?->cover_image;
    }

    /**
     * Delete the article's local public storage cover image when applicable.
     */
    private function deleteLocalCoverImage(Article $article): void
    {
        if ($article->isLocalStorageImage() && is_string($article->cover_image)) {
            Storage::disk('public')->delete($article->cover_image);
        }
    }

    /**
     * Serialize an Article model for Admin CMS Inertia props.
     *
     * @return array{
     *     id: int,
     *     title: string,
     *     slug: string,
     *     category: string,
     *     excerpt: string,
     *     content: string,
     *     cover_image: string|null,
     *     cover_image_url: string|null,
     *     is_local_cover_image: bool,
     *     layout: string,
     *     is_published: bool,
     *     published_at: string|null,
     *     created_at: string|null,
     *     updated_at: string|null
     * }
     */
    private function serializeArticle(Article $article): array
    {
        return [
            'id' => $article->id,
            'title' => $article->title,
            'slug' => $article->slug,
            'category' => $article->category,
            'excerpt' => $article->excerpt,
            'content' => $article->content,
            'cover_image' => $article->cover_image,
            'cover_image_url' => $article->resolveCoverImageUrl(),
            'is_local_cover_image' => $article->isLocalStorageImage(),
            'layout' => $article->layout,
            'is_published' => $article->is_published,
            'published_at' => $article->published_at?->toIso8601String(),
            'created_at' => $article->created_at?->toIso8601String(),
            'updated_at' => $article->updated_at?->toIso8601String(),
        ];
    }
}
