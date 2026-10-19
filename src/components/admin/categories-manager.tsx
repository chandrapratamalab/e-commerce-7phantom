"use client";

import { useState } from "react";
import {
  Edit2,
  FolderTree,
  Gamepad2,
  Layers,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  adminCreateCategoryAction,
  adminCreateProductCategoryDefAction,
  adminCreateSubCategoryAction,
  adminDeleteCategoryAction,
  adminDeleteProductCategoryDefAction,
  adminDeleteSubCategoryAction,
  adminUpdateCategoryAction,
  adminUpdateProductCategoryDefAction,
  adminUpdateSubCategoryAction,
} from "@/actions/admin";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import type {
  Category,
  DeliveryMethod,
  ProductCategoryDef,
  ProductType,
  SubCategory,
} from "@/lib/data/types";

interface CategoriesManagerProps {
  initialCategories: Category[];
  initialSubCategories: SubCategory[];
  initialProductCategoryDefs: ProductCategoryDef[];
}

export function CategoriesManager({
  initialCategories,
  initialSubCategories,
  initialProductCategoryDefs,
}: CategoriesManagerProps) {
  const [categories, setCategories] = useState(initialCategories);
  const [subCategories, setSubCategories] = useState(initialSubCategories);
  const [productDefs, setProductDefs] = useState(initialProductCategoryDefs);

  const [activeTab, setActiveTab] = useState<
    "categories" | "subcategories" | "product_types"
  >("categories");
  const [searchQuery, setSearchQuery] = useState("");

  // Modal states for Main Category
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [catName, setCatName] = useState("");
  const [catSlug, setCatSlug] = useState("");
  const [catDescription, setCatDescription] = useState("");
  const [catSortOrder, setCatSortOrder] = useState(1);
  const [catIsActive, setCatIsActive] = useState(true);

  // Modal states for Sub-Category (Game)
  const [subCategoryModalOpen, setSubCategoryModalOpen] = useState(false);
  const [editingSubCategory, setEditingSubCategory] =
    useState<SubCategory | null>(null);
  const [subName, setSubName] = useState("");
  const [subSlug, setSubSlug] = useState("");
  const [subCategoryId, setSubCategoryId] = useState("");
  const [subPublisher, setSubPublisher] = useState("");
  const [subDescription, setSubDescription] = useState("");
  const [subSortOrder, setSubSortOrder] = useState(1);
  const [subIsActive, setSubIsActive] = useState(true);

  // Modal states for Product Classification
  const [defModalOpen, setDefModalOpen] = useState(false);
  const [editingDef, setEditingDef] = useState<ProductCategoryDef | null>(null);
  const [defName, setDefName] = useState("");
  const [defSlug, setDefSlug] = useState("");
  const [defDescription, setDefDescription] = useState("");
  const [defDelivery, setDefDelivery] = useState<DeliveryMethod>("auto");
  const [defType, setDefType] = useState<ProductType>("goods");
  const [defIsActive, setDefIsActive] = useState(true);

  // Deletion alert state
  const [deleteAlert, setDeleteAlert] = useState<{
    type: "category" | "subcategory" | "def";
    id: string;
    name: string;
    productCount: number;
  } | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Auto-slug generator
  function slugify(text: string) {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  // Handlers for Category Dialog
  function openCreateCategory() {
    setEditingCategory(null);
    setCatName("");
    setCatSlug("");
    setCatDescription("");
    setCatSortOrder(categories.length + 1);
    setCatIsActive(true);
    setCategoryModalOpen(true);
  }

  function openEditCategory(category: Category) {
    setEditingCategory(category);
    setCatName(category.name);
    setCatSlug(category.slug);
    setCatDescription(category.description || "");
    setCatSortOrder(category.sortOrder);
    setCatIsActive(category.isActive !== false);
    setCategoryModalOpen(true);
  }

  async function handleSaveCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!catName.trim() || !catSlug.trim()) {
      toast.error("Category name and slug are required.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingCategory) {
        const res = await adminUpdateCategoryAction(editingCategory.id, {
          name: catName,
          slug: catSlug,
          description: catDescription,
          sortOrder: Number(catSortOrder),
          isActive: catIsActive,
        });
        if (!res.ok) throw new Error(res.error);

        setCategories((prev) =>
          prev.map((c) => (c.id === editingCategory.id ? res.category : c)),
        );
        toast.success(`Category "${res.category.name}" updated successfully.`);
      } else {
        const res = await adminCreateCategoryAction({
          name: catName,
          slug: catSlug,
          description: catDescription,
          sortOrder: Number(catSortOrder),
          isActive: catIsActive,
        });
        if (!res.ok) throw new Error(res.error);

        setCategories((prev) => [...prev, res.category]);
        toast.success(`Category "${res.category.name}" created successfully.`);
      }
      setCategoryModalOpen(false);
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Failed to save category.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  // Handlers for Sub-Category Dialog
  function openCreateSubCategory() {
    setEditingSubCategory(null);
    setSubName("");
    setSubSlug("");
    setSubCategoryId(categories[0]?.id || "");
    setSubPublisher("");
    setSubDescription("");
    setSubSortOrder(subCategories.length + 1);
    setSubIsActive(true);
    setSubCategoryModalOpen(true);
  }

  function openEditSubCategory(subCategory: SubCategory) {
    setEditingSubCategory(subCategory);
    setSubName(subCategory.name);
    setSubSlug(subCategory.slug);
    setSubCategoryId(subCategory.categoryId);
    setSubPublisher(subCategory.publisher || "");
    setSubDescription(subCategory.description || "");
    setSubSortOrder(subCategory.sortOrder);
    setSubIsActive(subCategory.isActive);
    setSubCategoryModalOpen(true);
  }

  async function handleSaveSubCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!subName.trim() || !subSlug.trim()) {
      toast.error("Sub-category name and slug are required.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingSubCategory) {
        const res = await adminUpdateSubCategoryAction(editingSubCategory.id, {
          name: subName,
          slug: subSlug,
          categoryId: subCategoryId,
          publisher: subPublisher,
          description: subDescription,
          sortOrder: Number(subSortOrder),
          isActive: subIsActive,
        });
        if (!res.ok) throw new Error(res.error);

        setSubCategories((prev) =>
          prev.map((s) => (s.id === editingSubCategory.id ? res.subCategory : s)),
        );
        toast.success(
          `Sub-category "${res.subCategory.name}" updated successfully.`,
        );
      } else {
        const res = await adminCreateSubCategoryAction({
          name: subName,
          slug: subSlug,
          categoryId: subCategoryId,
          publisher: subPublisher,
          description: subDescription,
          sortOrder: Number(subSortOrder),
          isActive: subIsActive,
        });
        if (!res.ok) throw new Error(res.error);

        setSubCategories((prev) => [...prev, res.subCategory]);
        toast.success(
          `Sub-category "${res.subCategory.name}" created successfully.`,
        );
      }
      setSubCategoryModalOpen(false);
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Failed to save sub-category.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  // Handlers for Product Category Def Dialog
  function openCreateDef() {
    setEditingDef(null);
    setDefName("");
    setDefSlug("");
    setDefDescription("");
    setDefDelivery("auto");
    setDefType("goods");
    setDefIsActive(true);
    setDefModalOpen(true);
  }

  function openEditDef(def: ProductCategoryDef) {
    setEditingDef(def);
    setDefName(def.name);
    setDefSlug(def.slug);
    setDefDescription(def.description);
    setDefDelivery(def.defaultDeliveryMethod);
    setDefType(def.defaultProductType);
    setDefIsActive(def.isActive);
    setDefModalOpen(true);
  }

  async function handleSaveDef(e: React.FormEvent) {
    e.preventDefault();
    if (!defName.trim() || !defSlug.trim()) {
      toast.error("Classification name and slug are required.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingDef) {
        const res = await adminUpdateProductCategoryDefAction(editingDef.id, {
          name: defName,
          slug: defSlug,
          description: defDescription,
          defaultDeliveryMethod: defDelivery,
          defaultProductType: defType,
          isActive: defIsActive,
        });
        if (!res.ok) throw new Error(res.error);

        setProductDefs((prev) =>
          prev.map((d) => (d.id === editingDef.id ? res.def : d)),
        );
        toast.success(
          `Classification "${res.def.name}" updated successfully.`,
        );
      } else {
        const res = await adminCreateProductCategoryDefAction({
          name: defName,
          slug: defSlug,
          description: defDescription,
          defaultDeliveryMethod: defDelivery,
          defaultProductType: defType,
          isActive: defIsActive,
        });
        if (!res.ok) throw new Error(res.error);

        setProductDefs((prev) => [...prev, res.def]);
        toast.success(
          `Classification "${res.def.name}" created successfully.`,
        );
      }
      setDefModalOpen(false);
    } catch (err: unknown) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to save classification.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  // Deletion execution
  async function handleConfirmDelete() {
    if (!deleteAlert) return;
    setIsSubmitting(true);

    try {
      if (deleteAlert.type === "category") {
        const res = await adminDeleteCategoryAction(deleteAlert.id);
        if (!res.ok) throw new Error(res.error);
        setCategories((prev) => prev.filter((c) => c.id !== deleteAlert.id));
        toast.success(`Category "${deleteAlert.name}" deleted.`);
      } else if (deleteAlert.type === "subcategory") {
        const res = await adminDeleteSubCategoryAction(deleteAlert.id);
        if (!res.ok) throw new Error(res.error);
        setSubCategories((prev) =>
          prev.filter((s) => s.id !== deleteAlert.id),
        );
        toast.success(`Sub-category "${deleteAlert.name}" deleted.`);
      } else if (deleteAlert.type === "def") {
        const res = await adminDeleteProductCategoryDefAction(deleteAlert.id);
        if (!res.ok) throw new Error(res.error);
        setProductDefs((prev) => prev.filter((d) => d.id !== deleteAlert.id));
        toast.success(`Classification "${deleteAlert.name}" deleted.`);
      }
      setDeleteAlert(null);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Deletion failed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  // Filtered views
  const filteredCategories = categories.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.slug.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const filteredSubCategories = subCategories.filter(
    (s) =>
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.publisher &&
        s.publisher.toLowerCase().includes(searchQuery.toLowerCase())),
  );

  const filteredProductDefs = productDefs.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.slug.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      {/* Page Title & Stats */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Taxonomy & Catalog Architecture
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Manage main commerce categories, game universes (sub-categories), and deliverable product types.
          </p>
        </div>

        {/* Global Action depending on active tab */}
        <div className="flex items-center gap-2">
          {activeTab === "categories" && (
            <Button
              onClick={openCreateCategory}
              className="gap-1.5 rounded-xl bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="size-3.5" />
              Add Main Category
            </Button>
          )}
          {activeTab === "subcategories" && (
            <Button
              onClick={openCreateSubCategory}
              className="gap-1.5 rounded-xl bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="size-3.5" />
              Add Game / Sub-Category
            </Button>
          )}
          {activeTab === "product_types" && (
            <Button
              onClick={openCreateDef}
              className="gap-1.5 rounded-xl bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="size-3.5" />
              Add Product Type
            </Button>
          )}
        </div>
      </div>

      {/* Concrete Gaming Taxonomy Hierarchy Example Card */}
      <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
          <div className="space-y-1 text-xs">
            <p className="font-semibold text-foreground">
              3-Level E-Commerce Hierarchy Example:
            </p>
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-muted-foreground">
              <span className="rounded-md border border-border bg-card px-2 py-0.5 text-foreground font-semibold">
                Kategori: ITEMS
              </span>
              <span>›</span>
              <span className="rounded-md border border-border bg-card px-2 py-0.5 text-info font-semibold">
                Sub-Kategori: Murder Mystery 2
              </span>
              <span>›</span>
              <span className="rounded-md border border-border bg-card px-2 py-0.5 text-warning font-semibold">
                Kategori Produk: items
              </span>
              <span>›</span>
              <span className="rounded-md border border-primary/40 bg-primary/10 px-2 py-0.5 text-primary font-bold">
                Nama: Harvester Murder Mystery 2
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Search & Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={(val) => {
          setActiveTab(val as typeof activeTab);
          setSearchQuery("");
        }}
        className="space-y-4"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <TabsList className="h-10 rounded-xl border border-border/80 bg-muted/30 p-1">
            <TabsTrigger
              value="categories"
              className="gap-1.5 rounded-lg text-xs font-medium data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-sm"
            >
              <FolderTree className="size-3.5" />
              Main Categories ({categories.length})
            </TabsTrigger>
            <TabsTrigger
              value="subcategories"
              className="gap-1.5 rounded-lg text-xs font-medium data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-sm"
            >
              <Gamepad2 className="size-3.5" />
              Sub-Categories / Games ({subCategories.length})
            </TabsTrigger>
            <TabsTrigger
              value="product_types"
              className="gap-1.5 rounded-lg text-xs font-medium data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-sm"
            >
              <Layers className="size-3.5" />
              Product Classifications ({productDefs.length})
            </TabsTrigger>
          </TabsList>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search taxonomy..."
              className="h-9 rounded-xl pl-9 text-xs"
            />
          </div>
        </div>

        {/* Tab 1: Main Categories */}
        <TabsContent value="categories" className="space-y-4">
          <div className="rounded-2xl border border-border bg-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border/80 bg-muted/20 text-[11px] uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-5 py-3.5">Category Name</th>
                    <th className="px-5 py-3.5">Slug</th>
                    <th className="px-5 py-3.5">Description</th>
                    <th className="px-5 py-3.5 text-center">Products</th>
                    <th className="px-5 py-3.5 text-center">Order</th>
                    <th className="px-5 py-3.5 text-center">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40 font-mono">
                  {filteredCategories.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="py-12 text-center text-xs text-muted-foreground"
                      >
                        No categories found. Click &quot;Add Main Category&quot; to create one.
                      </td>
                    </tr>
                  ) : (
                    filteredCategories.map((c) => (
                      <tr key={c.id} className="transition hover:bg-muted/10">
                        <td className="px-5 py-3.5 font-sans font-semibold text-foreground">
                          {c.name}
                        </td>
                        <td className="px-5 py-3.5 text-muted-foreground">
                          {c.slug}
                        </td>
                        <td className="max-w-xs truncate px-5 py-3.5 font-sans text-muted-foreground">
                          {c.description || "—"}
                        </td>
                        <td className="px-5 py-3.5 text-center tabular-nums text-foreground">
                          <Badge
                            variant="outline"
                            className="border-border/60 text-[11px]"
                          >
                            {c.productCount} drops
                          </Badge>
                        </td>
                        <td className="px-5 py-3.5 text-center tabular-nums text-muted-foreground">
                          #{c.sortOrder}
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          {c.isActive !== false ? (
                            <Badge
                              variant="outline"
                              className="border-success/30 text-success text-[11px]"
                            >
                              Active
                            </Badge>
                          ) : (
                            <Badge
                              variant="outline"
                              className="border-muted text-muted-foreground text-[11px]"
                            >
                              Disabled
                            </Badge>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="flex items-center justify-end gap-1 font-sans">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openEditCategory(c)}
                              className="h-8 gap-1 rounded-lg px-2 text-xs text-muted-foreground hover:text-foreground"
                            >
                              <Edit2 className="size-3.5" />
                              Edit
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                setDeleteAlert({
                                  type: "category",
                                  id: c.id,
                                  name: c.name,
                                  productCount: c.productCount,
                                })
                              }
                              className="h-8 rounded-lg px-2 text-xs text-danger/80 hover:bg-danger/10 hover:text-danger"
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        {/* Tab 2: Sub-Categories (Games & Universes) */}
        <TabsContent value="subcategories" className="space-y-4">
          <div className="rounded-2xl border border-border bg-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border/80 bg-muted/20 text-[11px] uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-5 py-3.5">Game Title / Sub-Category</th>
                    <th className="px-5 py-3.5">Parent Category</th>
                    <th className="px-5 py-3.5">Slug</th>
                    <th className="px-5 py-3.5">Publisher / Dev</th>
                    <th className="px-5 py-3.5 text-center">Products</th>
                    <th className="px-5 py-3.5 text-center">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40 font-mono">
                  {filteredSubCategories.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="py-12 text-center text-xs text-muted-foreground"
                      >
                        No sub-categories or games found. Click &quot;Add Game / Sub-Category&quot; to create one.
                      </td>
                    </tr>
                  ) : (
                    filteredSubCategories.map((s) => (
                      <tr key={s.id} className="transition hover:bg-muted/10">
                        <td className="px-5 py-3.5 font-sans font-semibold text-foreground">
                          {s.name}
                        </td>
                        <td className="px-5 py-3.5 font-sans">
                          <Badge
                            variant="outline"
                            className="border-primary/30 text-primary text-[11px]"
                          >
                            {s.categoryName || "General"}
                          </Badge>
                        </td>
                        <td className="px-5 py-3.5 text-muted-foreground">
                          {s.slug}
                        </td>
                        <td className="px-5 py-3.5 font-sans text-muted-foreground">
                          {s.publisher || "—"}
                        </td>
                        <td className="px-5 py-3.5 text-center tabular-nums text-foreground">
                          <Badge
                            variant="outline"
                            className="border-border/60 text-[11px]"
                          >
                            {s.productCount} drops
                          </Badge>
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          {s.isActive ? (
                            <Badge
                              variant="outline"
                              className="border-success/30 text-success text-[11px]"
                            >
                              Active
                            </Badge>
                          ) : (
                            <Badge
                              variant="outline"
                              className="border-muted text-muted-foreground text-[11px]"
                            >
                              Disabled
                            </Badge>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="flex items-center justify-end gap-1 font-sans">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openEditSubCategory(s)}
                              className="h-8 gap-1 rounded-lg px-2 text-xs text-muted-foreground hover:text-foreground"
                            >
                              <Edit2 className="size-3.5" />
                              Edit
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                setDeleteAlert({
                                  type: "subcategory",
                                  id: s.id,
                                  name: s.name,
                                  productCount: s.productCount,
                                })
                              }
                              className="h-8 rounded-lg px-2 text-xs text-danger/80 hover:bg-danger/10 hover:text-danger"
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        {/* Tab 3: Product Classifications */}
        <TabsContent value="product_types" className="space-y-4">
          <div className="rounded-2xl border border-border bg-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border/80 bg-muted/20 text-[11px] uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-5 py-3.5">Classification Name</th>
                    <th className="px-5 py-3.5">Slug</th>
                    <th className="px-5 py-3.5">Default Delivery Mode</th>
                    <th className="px-5 py-3.5">Deliverable Nature</th>
                    <th className="px-5 py-3.5">Description</th>
                    <th className="px-5 py-3.5 text-center">Active Drops</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40 font-mono">
                  {filteredProductDefs.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="py-12 text-center text-xs text-muted-foreground"
                      >
                        No product classifications found.
                      </td>
                    </tr>
                  ) : (
                    filteredProductDefs.map((p) => (
                      <tr key={p.id} className="transition hover:bg-muted/10">
                        <td className="px-5 py-3.5 font-sans font-semibold text-foreground">
                          {p.name}
                        </td>
                        <td className="px-5 py-3.5 text-muted-foreground">
                          {p.slug}
                        </td>
                        <td className="px-5 py-3.5 font-sans">
                          {p.defaultDeliveryMethod === "auto" ? (
                            <Badge
                              variant="outline"
                              className="border-success/30 text-success text-[11px]"
                            >
                              Instant Auto-Delivery
                            </Badge>
                          ) : (
                            <Badge
                              variant="outline"
                              className="border-warning/30 text-warning text-[11px]"
                            >
                              Manual Operator Queue
                            </Badge>
                          )}
                        </td>
                        <td className="px-5 py-3.5 font-sans capitalize text-muted-foreground">
                          {p.defaultProductType}
                        </td>
                        <td className="max-w-xs truncate px-5 py-3.5 font-sans text-muted-foreground">
                          {p.description}
                        </td>
                        <td className="px-5 py-3.5 text-center tabular-nums text-foreground">
                          <Badge
                            variant="outline"
                            className="border-border/60 text-[11px]"
                          >
                            {p.productCount} drops
                          </Badge>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="flex items-center justify-end gap-1 font-sans">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openEditDef(p)}
                              className="h-8 gap-1 rounded-lg px-2 text-xs text-muted-foreground hover:text-foreground"
                            >
                              <Edit2 className="size-3.5" />
                              Edit
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                setDeleteAlert({
                                  type: "def",
                                  id: p.id,
                                  name: p.name,
                                  productCount: p.productCount,
                                })
                              }
                              className="h-8 rounded-lg px-2 text-xs text-danger/80 hover:bg-danger/10 hover:text-danger"
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Main Category Dialog */}
      <Dialog open={categoryModalOpen} onOpenChange={setCategoryModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-lg font-bold">
              {editingCategory ? "Edit Main Category" : "Add Main Category"}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Define top-level store departments (e.g. ITEMS, TOPUPS, CURRENCY, BOOSTING, GIFT CARDS, ACCOUNTS).
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveCategory} className="space-y-4 py-2">
            <div>
              <label className="text-xs font-medium text-foreground">
                Category Name <span className="text-danger">*</span>
              </label>
              <Input
                value={catName}
                onChange={(e) => {
                  setCatName(e.target.value);
                  if (!editingCategory) {
                    setCatSlug(slugify(e.target.value));
                  }
                }}
                placeholder="e.g. ITEMS, TOPUPS, CURRENCY"
                className="mt-1.5 h-9 rounded-xl text-xs"
                required
              />
            </div>

            <div>
              <label className="text-xs font-medium text-foreground">
                URL Slug <span className="text-danger">*</span>
              </label>
              <Input
                value={catSlug}
                onChange={(e) => setCatSlug(slugify(e.target.value))}
                placeholder="e.g. items, topups, currency"
                className="mt-1.5 h-9 rounded-xl font-mono text-xs"
                required
              />
            </div>

            <div>
              <label className="text-xs font-medium text-foreground">
                Description
              </label>
              <Textarea
                value={catDescription}
                onChange={(e) => setCatDescription(e.target.value)}
                placeholder="Brief summary of digital goods sold under this department"
                className="mt-1.5 rounded-xl text-xs"
                rows={2}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-foreground">
                  Sort Order
                </label>
                <Input
                  type="number"
                  value={catSortOrder}
                  onChange={(e) => setCatSortOrder(parseInt(e.target.value) || 1)}
                  className="mt-1.5 h-9 rounded-xl font-mono text-xs"
                />
              </div>

              <div className="flex flex-col justify-end">
                <div className="flex items-center justify-between rounded-xl border border-border p-2">
                  <span className="text-xs text-foreground">Active</span>
                  <Switch
                    checked={catIsActive}
                    onCheckedChange={setCatIsActive}
                  />
                </div>
              </div>
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCategoryModalOpen(false)}
                className="h-9 rounded-xl text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="h-9 gap-1.5 rounded-xl bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary/90"
              >
                {isSubmitting && <Loader2 className="size-3.5 animate-spin" />}
                Save Category
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Sub-Category Dialog */}
      <Dialog
        open={subCategoryModalOpen}
        onOpenChange={setSubCategoryModalOpen}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-lg font-bold">
              {editingSubCategory
                ? "Edit Game / Sub-Category"
                : "Add Game / Sub-Category"}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Define the game title or universe (e.g. Murder Mystery 2, Valorant, Roblox, Genshin Impact, Honkai: Star Rail).
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveSubCategory} className="space-y-4 py-2">
            <div>
              <label className="text-xs font-medium text-foreground">
                Game / Sub-Category Name <span className="text-danger">*</span>
              </label>
              <Input
                value={subName}
                onChange={(e) => {
                  setSubName(e.target.value);
                  if (!editingSubCategory) {
                    setSubSlug(slugify(e.target.value));
                  }
                }}
                placeholder="e.g. Murder Mystery 2, Valorant, Roblox"
                className="mt-1.5 h-9 rounded-xl text-xs"
                required
              />
            </div>

            <div>
              <label className="text-xs font-medium text-foreground">
                Parent Category <span className="text-danger">*</span>
              </label>
              <select
                value={subCategoryId}
                onChange={(e) => setSubCategoryId(e.target.value)}
                className="mt-1.5 h-9 w-full rounded-xl border border-border bg-card px-3 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                required
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.slug})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-foreground">
                URL Slug <span className="text-danger">*</span>
              </label>
              <Input
                value={subSlug}
                onChange={(e) => setSubSlug(slugify(e.target.value))}
                placeholder="e.g. murder-mystery-2, valorant, roblox"
                className="mt-1.5 h-9 rounded-xl font-mono text-xs"
                required
              />
            </div>

            <div>
              <label className="text-xs font-medium text-foreground">
                Publisher / Developer
              </label>
              <Input
                value={subPublisher}
                onChange={(e) => setSubPublisher(e.target.value)}
                placeholder="e.g. Nikilis / Roblox, Riot Games, HoYoverse"
                className="mt-1.5 h-9 rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-foreground">
                Description
              </label>
              <Textarea
                value={subDescription}
                onChange={(e) => setSubDescription(e.target.value)}
                placeholder="Brief description of this game universe"
                className="mt-1.5 rounded-xl text-xs"
                rows={2}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-foreground">
                  Sort Order
                </label>
                <Input
                  type="number"
                  value={subSortOrder}
                  onChange={(e) =>
                    setSubSortOrder(parseInt(e.target.value) || 1)
                  }
                  className="mt-1.5 h-9 rounded-xl font-mono text-xs"
                />
              </div>

              <div className="flex flex-col justify-end">
                <div className="flex items-center justify-between rounded-xl border border-border p-2">
                  <span className="text-xs text-foreground">Active</span>
                  <Switch
                    checked={subIsActive}
                    onCheckedChange={setSubIsActive}
                  />
                </div>
              </div>
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setSubCategoryModalOpen(false)}
                className="h-9 rounded-xl text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="h-9 gap-1.5 rounded-xl bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary/90"
              >
                {isSubmitting && <Loader2 className="size-3.5 animate-spin" />}
                Save Game / Sub-Category
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Product Classification Dialog */}
      <Dialog open={defModalOpen} onOpenChange={setDefModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-lg font-bold">
              {editingDef
                ? "Edit Product Classification"
                : "Add Product Classification"}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Define the deliverable format (items, account, boosting, topup, currency, gift_card).
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveDef} className="space-y-4 py-2">
            <div>
              <label className="text-xs font-medium text-foreground">
                Classification Name <span className="text-danger">*</span>
              </label>
              <Input
                value={defName}
                onChange={(e) => {
                  setDefName(e.target.value);
                  if (!editingDef) {
                    setDefSlug(slugify(e.target.value));
                  }
                }}
                placeholder="e.g. Items & Skins, Account, Boosting, Topup"
                className="mt-1.5 h-9 rounded-xl text-xs"
                required
              />
            </div>

            <div>
              <label className="text-xs font-medium text-foreground">
                Identifier Slug <span className="text-danger">*</span>
              </label>
              <Input
                value={defSlug}
                onChange={(e) => setDefSlug(slugify(e.target.value))}
                placeholder="e.g. items, account, boosting, topup, currency"
                className="mt-1.5 h-9 rounded-xl font-mono text-xs"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-foreground">
                  Default Delivery Mode
                </label>
                <select
                  value={defDelivery}
                  onChange={(e) =>
                    setDefDelivery(e.target.value as DeliveryMethod)
                  }
                  className="mt-1.5 h-9 w-full rounded-xl border border-border bg-card px-3 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="auto">Instant Auto-Delivery</option>
                  <option value="manual">Manual Operator Queue</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-foreground">
                  Product Nature
                </label>
                <select
                  value={defType}
                  onChange={(e) => setDefType(e.target.value as ProductType)}
                  className="mt-1.5 h-9 w-full rounded-xl border border-border bg-card px-3 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="goods">Goods (Digital Item)</option>
                  <option value="service">Service (Boosting / Coaching)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-foreground">
                Description
              </label>
              <Textarea
                value={defDescription}
                onChange={(e) => setDefDescription(e.target.value)}
                placeholder="Explain what kind of deliverable this category represents"
                className="mt-1.5 rounded-xl text-xs"
                rows={2}
              />
            </div>

            <div className="flex items-center justify-between rounded-xl border border-border p-2">
              <span className="text-xs text-foreground">Active for Catalog</span>
              <Switch checked={defIsActive} onCheckedChange={setDefIsActive} />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDefModalOpen(false)}
                className="h-9 rounded-xl text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="h-9 gap-1.5 rounded-xl bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary/90"
              >
                {isSubmitting && <Loader2 className="size-3.5 animate-spin" />}
                Save Classification
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Alert */}
      <AlertDialog
        open={Boolean(deleteAlert)}
        onOpenChange={(open) => !open && setDeleteAlert(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-heading text-lg font-bold">
              Confirm Deletion: {deleteAlert?.name}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs leading-relaxed text-muted-foreground">
              {deleteAlert && deleteAlert.productCount > 0 ? (
                <span className="text-danger font-medium">
                  Warning: There are currently {deleteAlert.productCount} active
                  products assigned to this item. You cannot delete it until
                  those products are reassigned or deactivated.
                </span>
              ) : (
                "Are you sure you want to permanently remove this entry? This action cannot be undone."
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="h-9 rounded-xl text-xs">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              disabled={
                isSubmitting || (deleteAlert ? deleteAlert.productCount > 0 : false)
              }
              className="h-9 rounded-xl bg-danger text-xs font-semibold text-white hover:bg-danger/90 disabled:opacity-50"
            >
              {isSubmitting && <Loader2 className="mr-1 size-3.5 animate-spin" />}
              Delete Permanently
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
