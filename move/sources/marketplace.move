module marketplace::marketplace {
    use std::string::{Self, String};
    use std::vector;
    use std::option::{Self, Option};
    use sui::object::{Self, UID, ID};
    use sui::transfer;
    use sui::tx_context::{Self, TxContext};
    use sui::coin::{Self, Coin};
    use sui::sui::SUI;
    use sui::event;
    use sui::clock::{Self, Clock};
    use sui::table::{Self, Table};

    // Error codes
    const EInvalidPrice: u64 = 1;
    const ENotOwner: u64 = 2;
    const EInsufficientFunds: u64 = 3;
    const EListingNotActive: u64 = 4;
    const EEscrowNotFound: u64 = 5;
    const EUnauthorized: u64 = 6;
    const EEscrowAlreadyCompleted: u64 = 7;
    const EListingNotFound: u64 = 8;
    const ENotAuthorizedBuyer: u64 = 9;
    const EInvalidBuyerAddress: u64 = 10;
    const EEscrowExpired: u64 = 11;
    const EEscrowNotExpired: u64 = 12;
    const EInvalidDuration: u64 = 13;

    // Constants
    const ESCROW_STATUS_PENDING: u8 = 0;
    const ESCROW_STATUS_FUNDS_LOCKED: u8 = 1;
    const ESCROW_STATUS_COMPLETED: u8 = 2;
    const ESCROW_STATUS_DISPUTED: u8 = 3;
    const ESCROW_STATUS_EXPIRED: u8 = 4;

    const LISTING_TYPE_STANDARD: u8 = 0;
    const LISTING_TYPE_PRIVATE: u8 = 1;
    const LISTING_TYPE_ESCROW: u8 = 2;

    const MS_PER_DAY: u64 = 86400000; // 24 * 60 * 60 * 1000

    // Structs
    struct Marketplace has key {
        id: UID,
        listings: Table<ID, Listing>,
        escrows: Table<ID, EscrowTransaction>,
        fee_percentage: u64, // Fee in basis points (100 = 1%)
        admin: address,
    }

    struct Listing has key, store {
        id: UID,
        seller: address,
        title: String,
        description: String,
        price: u64,
        category: String,
        image_url: String,
        is_active: bool,
        listing_type: u8, // 0: standard, 1: private, 2: escrow
        authorized_buyer: Option<address>, // Only this address can buy if private/escrow
        escrow_duration_days: Option<u64>, // Duration in days for escrow listings
        created_at: u64,
        royalty_percentage: u64, // Royalty in basis points
    }

    struct EscrowTransaction has key, store {
        id: UID,
        listing_id: ID,
        buyer: address,
        seller: address,
        amount: u64,
        status: u8, // 0: pending, 1: funds_locked, 2: completed, 3: disputed, 4: expired
        created_at: u64,
        expires_at: u64,
        completed_at: Option<u64>,
        funds: Option<Coin<SUI>>, // Actual funds held in escrow
    }

    struct MarketplaceCap has key {
        id: UID,
    }

    // Events
    struct ListingCreated has copy, drop {
        listing_id: ID,
        seller: address,
        title: String,
        price: u64,
        listing_type: u8,
        authorized_buyer: Option<address>,
        escrow_duration_days: Option<u64>,
    }

    struct ListingPurchased has copy, drop {
        listing_id: ID,
        buyer: address,
        seller: address,
        price: u64,
    }

    struct EscrowCreated has copy, drop {
        escrow_id: ID,
        listing_id: ID,
        buyer: address,
        seller: address,
        amount: u64,
        expires_at: u64,
    }

    struct EscrowCompleted has copy, drop {
        escrow_id: ID,
        listing_id: ID,
        buyer: address,
        seller: address,
        amount: u64,
    }

    struct EscrowExpired has copy, drop {
        escrow_id: ID,
        listing_id: ID,
        buyer: address,
        seller: address,
        amount: u64,
    }

    // Initialize the marketplace
    fun init(ctx: &mut TxContext) {
        let marketplace = Marketplace {
            id: object::new(ctx),
            listings: table::new(ctx),
            escrows: table::new(ctx),
            fee_percentage: 250, // 2.5%
            admin: tx_context::sender(ctx),
        };

        let cap = MarketplaceCap {
            id: object::new(ctx),
        };

        transfer::share_object(marketplace);
        transfer::transfer(cap, tx_context::sender(ctx));
    }

    // Create a new standard listing (public)
    public entry fun create_listing(
        marketplace: &mut Marketplace,
        title: vector<u8>,
        description: vector<u8>,
        price: u64,
        category: vector<u8>,
        image_url: vector<u8>,
        royalty_percentage: u64,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        assert!(price > 0, EInvalidPrice);

        let listing = Listing {
            id: object::new(ctx),
            seller: tx_context::sender(ctx),
            title: string::utf8(title),
            description: string::utf8(description),
            price,
            category: string::utf8(category),
            image_url: string::utf8(image_url),
            is_active: true,
            listing_type: LISTING_TYPE_STANDARD,
            authorized_buyer: option::none(),
            escrow_duration_days: option::none(),
            created_at: clock::timestamp_ms(clock),
            royalty_percentage,
        };

        let listing_id = object::id(&listing);
        
        event::emit(ListingCreated {
            listing_id,
            seller: tx_context::sender(ctx),
            title: listing.title,
            price,
            listing_type: LISTING_TYPE_STANDARD,
            authorized_buyer: option::none(),
            escrow_duration_days: option::none(),
        });

        table::add(&mut marketplace.listings, listing_id, listing);
    }

    // Create a new private listing (restricted to specific buyer)
    public entry fun create_private_listing(
        marketplace: &mut Marketplace,
        title: vector<u8>,
        description: vector<u8>,
        price: u64,
        category: vector<u8>,
        image_url: vector<u8>,
        authorized_buyer: address,
        royalty_percentage: u64,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        assert!(price > 0, EInvalidPrice);
        assert!(authorized_buyer != tx_context::sender(ctx), EInvalidBuyerAddress);

        let listing = Listing {
            id: object::new(ctx),
            seller: tx_context::sender(ctx),
            title: string::utf8(title),
            description: string::utf8(description),
            price,
            category: string::utf8(category),
            image_url: string::utf8(image_url),
            is_active: true,
            listing_type: LISTING_TYPE_PRIVATE,
            authorized_buyer: option::some(authorized_buyer),
            escrow_duration_days: option::none(),
            created_at: clock::timestamp_ms(clock),
            royalty_percentage,
        };

        let listing_id = object::id(&listing);
        
        event::emit(ListingCreated {
            listing_id,
            seller: tx_context::sender(ctx),
            title: listing.title,
            price,
            listing_type: LISTING_TYPE_PRIVATE,
            authorized_buyer: option::some(authorized_buyer),
            escrow_duration_days: option::none(),
        });

        table::add(&mut marketplace.listings, listing_id, listing);
    }

    // Create a new escrow listing
    public entry fun create_escrow_listing(
        marketplace: &mut Marketplace,
        title: vector<u8>,
        description: vector<u8>,
        price: u64,
        category: vector<u8>,
        image_url: vector<u8>,
        authorized_buyer: address,
        escrow_duration_days: u64,
        royalty_percentage: u64,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        assert!(price > 0, EInvalidPrice);
        assert!(authorized_buyer != tx_context::sender(ctx), EInvalidBuyerAddress);
        assert!(escrow_duration_days > 0 && escrow_duration_days <= 30, EInvalidDuration);

        let listing = Listing {
            id: object::new(ctx),
            seller: tx_context::sender(ctx),
            title: string::utf8(title),
            description: string::utf8(description),
            price,
            category: string::utf8(category),
            image_url: string::utf8(image_url),
            is_active: true,
            listing_type: LISTING_TYPE_ESCROW,
            authorized_buyer: option::some(authorized_buyer),
            escrow_duration_days: option::some(escrow_duration_days),
            created_at: clock::timestamp_ms(clock),
            royalty_percentage,
        };

        let listing_id = object::id(&listing);
        
        event::emit(ListingCreated {
            listing_id,
            seller: tx_context::sender(ctx),
            title: listing.title,
            price,
            listing_type: LISTING_TYPE_ESCROW,
            authorized_buyer: option::some(authorized_buyer),
            escrow_duration_days: option::some(escrow_duration_days),
        });

        table::add(&mut marketplace.listings, listing_id, listing);
    }

    // Purchase an item (creates escrow for escrow listings, direct transfer for others)
    public entry fun purchase_item(
        marketplace: &mut Marketplace,
        listing_id: ID,
        payment: Coin<SUI>,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        assert!(table::contains(&marketplace.listings, listing_id), EListingNotFound);
        
        let listing = table::borrow_mut(&mut marketplace.listings, listing_id);
        assert!(listing.is_active, EListingNotActive);
        
        let buyer = tx_context::sender(ctx);
        assert!(buyer != listing.seller, EUnauthorized);

        // Check if buyer is authorized for private/escrow listings
        if (listing.listing_type == LISTING_TYPE_PRIVATE || listing.listing_type == LISTING_TYPE_ESCROW) {
            assert!(option::is_some(&listing.authorized_buyer), ENotAuthorizedBuyer);
            let authorized_buyer = *option::borrow(&listing.authorized_buyer);
            assert!(buyer == authorized_buyer, ENotAuthorizedBuyer);
        };
        
        let payment_amount = coin::value(&payment);
        assert!(payment_amount >= listing.price, EInsufficientFunds);

        // Handle different listing types
        if (listing.listing_type == LISTING_TYPE_ESCROW) {
            // Create escrow transaction for escrow listings
            let duration_days = *option::borrow(&listing.escrow_duration_days);
            let expires_at = clock::timestamp_ms(clock) + (duration_days * MS_PER_DAY);
            
            let escrow = EscrowTransaction {
                id: object::new(ctx),
                listing_id,
                buyer,
                seller: listing.seller,
                amount: listing.price,
                status: ESCROW_STATUS_FUNDS_LOCKED,
                created_at: clock::timestamp_ms(clock),
                expires_at,
                completed_at: option::none(),
                funds: option::some(payment),
            };

            let escrow_id = object::id(&escrow);

            event::emit(EscrowCreated {
                escrow_id,
                listing_id,
                buyer,
                seller: listing.seller,
                amount: listing.price,
                expires_at,
            });

            table::add(&mut marketplace.escrows, escrow_id, escrow);
        } else {
            // Direct transfer for standard and private listings
            event::emit(ListingPurchased {
                listing_id,
                buyer,
                seller: listing.seller,
                price: listing.price,
            });

            // Transfer payment to seller (minus marketplace fee)
            let fee_amount = (listing.price * marketplace.fee_percentage) / 10000;
            let seller_amount = listing.price - fee_amount;
            
            if (seller_amount > 0) {
                let seller_payment = coin::split(&mut payment, seller_amount, ctx);
                transfer::public_transfer(seller_payment, listing.seller);
            };
            
            // Transfer fee to marketplace admin
            if (coin::value(&payment) > 0) {
                transfer::public_transfer(payment, marketplace.admin);
            } else {
                coin::destroy_zero(payment);
            };
        };

        // Deactivate the listing
        listing.is_active = false;
    }

    // Complete escrow transaction (buyer confirms receipt)
    public entry fun complete_escrow(
        marketplace: &mut Marketplace,
        escrow_id: ID,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        assert!(table::contains(&marketplace.escrows, escrow_id), EEscrowNotFound);
        
        let escrow = table::borrow_mut(&mut marketplace.escrows, escrow_id);
        assert!(escrow.buyer == tx_context::sender(ctx), EUnauthorized);
        assert!(escrow.status == ESCROW_STATUS_FUNDS_LOCKED, EEscrowAlreadyCompleted);
        assert!(clock::timestamp_ms(clock) <= escrow.expires_at, EEscrowExpired);

        // Update escrow status
        escrow.status = ESCROW_STATUS_COMPLETED;
        escrow.completed_at = option::some(clock::timestamp_ms(clock));

        // Release funds to seller
        if (option::is_some(&escrow.funds)) {
            let payment = option::extract(&mut escrow.funds);
            let fee_amount = (escrow.amount * marketplace.fee_percentage) / 10000;
            let seller_amount = escrow.amount - fee_amount;
            
            if (seller_amount > 0) {
                let seller_payment = coin::split(&mut payment, seller_amount, ctx);
                transfer::public_transfer(seller_payment, escrow.seller);
            };
            
            // Transfer fee to marketplace admin
            if (coin::value(&payment) > 0) {
                transfer::public_transfer(payment, marketplace.admin);
            } else {
                coin::destroy_zero(payment);
            };
        };

        event::emit(EscrowCompleted {
            escrow_id,
            listing_id: escrow.listing_id,
            buyer: escrow.buyer,
            seller: escrow.seller,
            amount: escrow.amount,
        });
    }

    // Auto-release escrow funds after expiration (can be called by anyone)
    public entry fun release_expired_escrow(
        marketplace: &mut Marketplace,
        escrow_id: ID,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        assert!(table::contains(&marketplace.escrows, escrow_id), EEscrowNotFound);
        
        let escrow = table::borrow_mut(&mut marketplace.escrows, escrow_id);
        assert!(escrow.status == ESCROW_STATUS_FUNDS_LOCKED, EEscrowAlreadyCompleted);
        assert!(clock::timestamp_ms(clock) > escrow.expires_at, EEscrowNotExpired);

        // Update escrow status
        escrow.status = ESCROW_STATUS_EXPIRED;
        escrow.completed_at = option::some(clock::timestamp_ms(clock));

        // Release funds to seller
        if (option::is_some(&escrow.funds)) {
            let payment = option::extract(&mut escrow.funds);
            let fee_amount = (escrow.amount * marketplace.fee_percentage) / 10000;
            let seller_amount = escrow.amount - fee_amount;
            
            if (seller_amount > 0) {
                let seller_payment = coin::split(&mut payment, seller_amount, ctx);
                transfer::public_transfer(seller_payment, escrow.seller);
            };
            
            // Transfer fee to marketplace admin
            if (coin::value(&payment) > 0) {
                transfer::public_transfer(payment, marketplace.admin);
            } else {
                coin::destroy_zero(payment);
            };
        };

        event::emit(EscrowExpired {
            escrow_id,
            listing_id: escrow.listing_id,
            buyer: escrow.buyer,
            seller: escrow.seller,
            amount: escrow.amount,
        });
    }

    // Dispute escrow transaction (buyer disputes)
    public entry fun dispute_escrow(
        marketplace: &mut Marketplace,
        escrow_id: ID,
        ctx: &mut TxContext
    ) {
        assert!(table::contains(&marketplace.escrows, escrow_id), EEscrowNotFound);
        
        let escrow = table::borrow_mut(&mut marketplace.escrows, escrow_id);
        assert!(escrow.buyer == tx_context::sender(ctx), EUnauthorized);
        assert!(escrow.status == ESCROW_STATUS_FUNDS_LOCKED, EEscrowAlreadyCompleted);

        // Update escrow status to disputed
        escrow.status = ESCROW_STATUS_DISPUTED;
        // In a full implementation, this would trigger admin review process
    }

    // Update listing
    public entry fun update_listing(
        marketplace: &mut Marketplace,
        listing_id: ID,
        title: vector<u8>,
        description: vector<u8>,
        price: u64,
        ctx: &mut TxContext
    ) {
        assert!(table::contains(&marketplace.listings, listing_id), EListingNotFound);
        
        let listing = table::borrow_mut(&mut marketplace.listings, listing_id);
        assert!(listing.seller == tx_context::sender(ctx), ENotOwner);
        assert!(price > 0, EInvalidPrice);

        listing.title = string::utf8(title);
        listing.description = string::utf8(description);
        listing.price = price;
    }

    // Update authorized buyer for private/escrow listing
    public entry fun update_authorized_buyer(
        marketplace: &mut Marketplace,
        listing_id: ID,
        new_buyer: address,
        ctx: &mut TxContext
    ) {
        assert!(table::contains(&marketplace.listings, listing_id), EListingNotFound);
        
        let listing = table::borrow_mut(&mut marketplace.listings, listing_id);
        assert!(listing.seller == tx_context::sender(ctx), ENotOwner);
        assert!(listing.listing_type == LISTING_TYPE_PRIVATE || listing.listing_type == LISTING_TYPE_ESCROW, EUnauthorized);
        assert!(new_buyer != listing.seller, EInvalidBuyerAddress);

        listing.authorized_buyer = option::some(new_buyer);
    }

    // Convert private/escrow listing to standard
    public entry fun make_listing_public(
        marketplace: &mut Marketplace,
        listing_id: ID,
        ctx: &mut TxContext
    ) {
        assert!(table::contains(&marketplace.listings, listing_id), EListingNotFound);
        
        let listing = table::borrow_mut(&mut marketplace.listings, listing_id);
        assert!(listing.seller == tx_context::sender(ctx), ENotOwner);

        listing.listing_type = LISTING_TYPE_STANDARD;
        listing.authorized_buyer = option::none();
        listing.escrow_duration_days = option::none();
    }

    // Deactivate listing
    public entry fun deactivate_listing(
        marketplace: &mut Marketplace,
        listing_id: ID,
        ctx: &mut TxContext
    ) {
        assert!(table::contains(&marketplace.listings, listing_id), EListingNotFound);
        
        let listing = table::borrow_mut(&mut marketplace.listings, listing_id);
        assert!(listing.seller == tx_context::sender(ctx), ENotOwner);

        listing.is_active = false;
    }

    // Admin functions
    public entry fun update_fee(
        marketplace: &mut Marketplace,
        _cap: &MarketplaceCap,
        new_fee: u64,
        _ctx: &mut TxContext
    ) {
        marketplace.fee_percentage = new_fee;
    }

    // View functions
    public fun get_listing_price(marketplace: &Marketplace, listing_id: ID): u64 {
        let listing = table::borrow(&marketplace.listings, listing_id);
        listing.price
    }

    public fun get_listing_type(marketplace: &Marketplace, listing_id: ID): u8 {
        let listing = table::borrow(&marketplace.listings, listing_id);
        listing.listing_type
    }

    public fun get_escrow_status(marketplace: &Marketplace, escrow_id: ID): u8 {
        let escrow = table::borrow(&marketplace.escrows, escrow_id);
        escrow.status
    }

    public fun get_escrow_expires_at(marketplace: &Marketplace, escrow_id: ID): u64 {
        let escrow = table::borrow(&marketplace.escrows, escrow_id);
        escrow.expires_at
    }

    public fun is_listing_active(marketplace: &Marketplace, listing_id: ID): bool {
        let listing = table::borrow(&marketplace.listings, listing_id);
        listing.is_active
    }

    public fun is_escrow_expired(marketplace: &Marketplace, escrow_id: ID, clock: &Clock): bool {
        let escrow = table::borrow(&marketplace.escrows, escrow_id);
        clock::timestamp_ms(clock) > escrow.expires_at
    }

    public fun get_authorized_buyer(marketplace: &Marketplace, listing_id: ID): Option<address> {
        let listing = table::borrow(&marketplace.listings, listing_id);
        listing.authorized_buyer
    }

    public fun can_purchase(marketplace: &Marketplace, listing_id: ID, buyer: address): bool {
        let listing = table::borrow(&marketplace.listings, listing_id);
        
        if (!listing.is_active) {
            return false
        };

        if (buyer == listing.seller) {
            return false
        };

        if (listing.listing_type == LISTING_TYPE_PRIVATE || listing.listing_type == LISTING_TYPE_ESCROW) {
            if (option::is_none(&listing.authorized_buyer)) {
                return false
            };
            let authorized_buyer = *option::borrow(&listing.authorized_buyer);
            return buyer == authorized_buyer
        };

        true
    }
}
