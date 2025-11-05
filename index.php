<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Binance P2P - Top USDT Sellers</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            padding: 20px;
        }
        
        .container {
            max-width: 1200px;
            margin: 0 auto;
        }
        
        .header {
            text-align: center;
            color: white;
            margin-bottom: 30px;
        }
        
        .header h1 {
            font-size: 2.5rem;
            margin-bottom: 10px;
            font-weight: 700;
        }
        
        .header p {
            font-size: 1.1rem;
            opacity: 0.9;
        }
        
        .refresh-btn {
            background: white;
            color: #667eea;
            border: none;
            padding: 12px 24px;
            border-radius: 8px;
            font-size: 1rem;
            font-weight: 600;
            cursor: pointer;
            margin: 20px auto;
            display: block;
            transition: transform 0.2s, box-shadow 0.2s;
        }
        
        .refresh-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        }
        
        .card {
            background: white;
            border-radius: 12px;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            overflow: hidden;
        }
        
        .table-container {
            overflow-x: auto;
        }
        
        table {
            width: 100%;
            border-collapse: collapse;
        }
        
        thead {
            background: #f8f9fa;
        }
        
        th {
            padding: 16px;
            text-align: left;
            font-weight: 600;
            color: #495057;
            font-size: 0.875rem;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
        
        td {
            padding: 16px;
            border-top: 1px solid #e9ecef;
        }
        
        tbody tr:hover {
            background: #f8f9fa;
        }
        
        .rank {
            font-weight: 700;
            color: #667eea;
            font-size: 1.2rem;
        }
        
        .price {
            font-weight: 600;
            color: #28a745;
            font-size: 1.1rem;
        }
        
        .amount {
            color: #495057;
        }
        
        .merchant {
            font-weight: 500;
            color: #212529;
        }
        
        .payment-methods {
            display: flex;
            flex-wrap: wrap;
            gap: 6px;
        }
        
        .payment-badge {
            background: #e7f3ff;
            color: #0066cc;
            padding: 4px 10px;
            border-radius: 4px;
            font-size: 0.75rem;
            font-weight: 500;
        }
        
        .error {
            background: #f8d7da;
            color: #721c24;
            padding: 16px;
            border-radius: 8px;
            margin: 20px 0;
            text-align: center;
        }
        
        .loading {
            text-align: center;
            padding: 40px;
            color: white;
            font-size: 1.2rem;
        }
        
        .last-updated {
            text-align: center;
            color: white;
            margin-top: 20px;
            font-size: 0.9rem;
            opacity: 0.8;
        }
        
        @media (max-width: 768px) {
            .header h1 {
                font-size: 1.8rem;
            }
            
            th, td {
                padding: 12px 8px;
                font-size: 0.875rem;
            }
            
            .payment-methods {
                flex-direction: column;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🪙 Binance P2P Market</h1>
            <p>Top 5 USDT Sellers - Best Prices in Real-Time</p>
        </div>
        
        <button class="refresh-btn" onclick="location.reload()">🔄 Refresh Data</button>
        
        <?php
        // API endpoint
        $url = 'https://p2p.binance.com/bapi/c2c/v2/friendly/c2c/adv/search';
        
        // Request payload
        $data = array(
            'fiat' => 'NGN',
            'page' => 1,
            'rows' => 20,
            'tradeType' => 'SELL',
            'asset' => 'USDT',
            'countries' => array(),
            'proMerchantAds' => false,
            'shieldMerchantAds' => false,
            'filterType' => 'all',
            'periods' => array(),
            'additionalKycVerifyFilter' => 0,
            'publisherType' => null,
            'payTypes' => array(),
            'classifies' => array('mass', 'profession', 'fiat_trade')
        );
        
        // Initialize cURL
        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
        curl_setopt($ch, CURLOPT_HTTPHEADER, array(
            'Content-Type: application/json',
            'Accept: application/json'
        ));
        
        // Execute request
        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        
        if ($httpCode === 200 && $response) {
            $result = json_decode($response, true);
            
            if (isset($result['data']) && is_array($result['data'])) {
                // Filter and sort data
                $filtered = array_filter($result['data'], function($item) {
                    return isset($item['adv']['tradableQuantity']) && 
                           floatval($item['adv']['tradableQuantity']) >= 500;
                });
                
                usort($filtered, function($a, $b) {
                    return floatval($a['adv']['price']) <=> floatval($b['adv']['price']);
                });
                
                $topSellers = array_slice($filtered, 0, 5);
                
                if (count($topSellers) > 0) {
                    echo '<div class="card">';
                    echo '<div class="table-container">';
                    echo '<table>';
                    echo '<thead>';
                    echo '<tr>';
                    echo '<th>Rank</th>';
                    echo '<th>Merchant</th>';
                    echo '<th>Price (NGN)</th>';
                    echo '<th>Available (USDT)</th>';
                    echo '<th>Limit (NGN)</th>';
                    echo '<th>Payment Methods</th>';
                    echo '</tr>';
                    echo '</thead>';
                    echo '<tbody>';
                    
                    foreach ($topSellers as $index => $seller) {
                        $adv = $seller['adv'];
                        $advertiser = $seller['advertiser'];
                        
                        echo '<tr>';
                        echo '<td><span class="rank">#' . ($index + 1) . '</span></td>';
                        echo '<td><span class="merchant">' . htmlspecialchars($advertiser['nickName']) . '</span></td>';
                        echo '<td><span class="price">₦' . number_format(floatval($adv['price']), 2) . '</span></td>';
                        echo '<td><span class="amount">' . number_format(floatval($adv['tradableQuantity']), 2) . '</span></td>';
                        echo '<td><span class="amount">₦' . number_format(floatval($adv['minSingleTransAmount']), 0) . ' - ₦' . number_format(floatval($adv['dynamicMaxSingleTransAmount']), 0) . '</span></td>';
                        echo '<td><div class="payment-methods">';
                        
                        if (isset($adv['tradeMethods']) && is_array($adv['tradeMethods'])) {
                            foreach ($adv['tradeMethods'] as $method) {
                                echo '<span class="payment-badge">' . htmlspecialchars($method['identifier']) . '</span>';
                            }
                        }
                        
                        echo '</div></td>';
                        echo '</tr>';
                    }
                    
                    echo '</tbody>';
                    echo '</table>';
                    echo '</div>';
                    echo '</div>';
                    
                    echo '<div class="last-updated">Last updated: ' . date('Y-m-d H:i:s') . ' (Auto-refresh every 30 seconds)</div>';
                } else {
                    echo '<div class="error">No sellers found with available USDT ≥ 500</div>';
                }
            } else {
                echo '<div class="error">Invalid response format from Binance API</div>';
            }
        } else {
            echo '<div class="error">Failed to fetch data from Binance API (HTTP ' . $httpCode . ')</div>';
        }
        ?>
    </div>
    
    <script>
        // Auto-refresh every 30 seconds
        setTimeout(function() {
            location.reload();
        }, 30000);
    </script>
</body>
</html>
